// routes/conversations.js
/**
 * Handles fetching conversations for a given user using MongoDB.
 */

// const logger = require("firebase-functions/logger"); // Replaced with console for standalone server
const { Conversation } = require('../utils/chatUtils');
const { sanityClient } = require('../config/sanity');

module.exports = (sanityClient) => async (req, res) => {
  const { userId } = req.params;

  const authedUid = String(req.user?.uid || '');
  if (!authedUid || String(userId) !== authedUid) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    console.log(`Searching for conversations for user: ${userId}`);
    
    // Find conversations where the user is a participant
    const conversations = await Conversation.find({
      participants: userId
    }).sort({ lastUpdated: -1 }).lean();

    console.log(`Found ${conversations.length} conversations for user ${userId}:`, conversations.map(c => ({
      _id: c._id,
      participants: c.participants,
      type: c.type,
      productId: c.productId,
      requestId: c.requestId
    })));

    if (conversations.length === 0) {
      console.log(`No conversations found for user ${userId}.`);
      return res.json([]);
    }

    const enrichedConversations = await Promise.all(
      conversations.map(async (conversation) => {
        const otherUserId = conversation.participants.find((id) => id !== userId);
        const isProduct = conversation.type === "product";
        const idField = isProduct ? "productId" : "requestId";

        const result = {
          conversationId: conversation._id.toString(),
          lastMessage: conversation.lastMessage || "",
          lastUpdated: conversation.lastUpdated.toISOString(),
          participants: conversation.participants,
          type: conversation.type || "product",
          [idField]: conversation[idField] || null,
          otherUser: {
            userId: otherUserId,
            fullName: "User",
            profileImage: "/placeholder.jpg",
          },
          title: "Conversation",
          image: "/placeholder.jpg",
        };

        try {
          // Get other user's profile from Sanity
          const sanityProfile = await sanityClient.fetch(
            `*[_type == "userProfile" && uid == $uid][0]{
                fullName,
                "profileImage": profileImage.asset->url
              }`,
            { uid: otherUserId }
          );

          if (sanityProfile) {
            result.otherUser = {
              userId: otherUserId,
              fullName: sanityProfile.fullName || "User",
              profileImage: sanityProfile.profileImage || "/placeholder.jpg",
            };
          }

          // Get item details (product or request) from Sanity
          if (isProduct && conversation.productId) {
            const productData = await sanityClient.fetch(
              `*[_type == "productListing" && _id == $productId][0]{
                  title,
                  "image": images[0].asset->url
                }`,
              { productId: conversation.productId }
            );
            if (productData) {
              result.title = productData.title || "Product";
              result.image = productData.image || "/placeholder.jpg";
            }
          } else if (conversation.requestId) {
            const requestData = await sanityClient.fetch(
              `*[_type == "requestProduct" && _id == $requestId][0]{
                  title,
                  "image": images[0].asset->url
                }`,
              { requestId: conversation.requestId }
            );
            if (requestData) {
              result.title = requestData.title || "Request";
              result.image = requestData.image || "/placeholder.jpg";
            }
          }
        } catch (error) {
          console.error(`Error fetching details for conversation ${conversation._id}:`, error);
          // Continue processing other conversations even if one fails
        }

        return result;
      })
    );

    res.json(enrichedConversations);
  } catch (err) {
    console.error("Error fetching conversations:", err);
    res.status(500).json({
      error: "Failed to fetch conversations",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

// Find or create a conversation between two users for a product
async function findOrCreateConversation(req, res) {
  const { userA, userB, productId } = req.body;
  if (!userA || !userB || !productId) {
    return res.status(400).json({ error: 'userA, userB, and productId are required' });
  }
  try {
    let conversation = await Conversation.findOne({
      participants: { $all: [userA, userB], $size: 2 },
      productId,
    });
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [userA, userB],
        productId,
      });
    }
    res.json(conversation);
  } catch (err) {
    res.status(500).json({ error: 'Failed to find or create conversation', details: err.message });
  }
}

module.exports.findOrCreateConversation = findOrCreateConversation;

// Get all conversations for a user (buyer or seller)
async function getUserConversations(req, res) {
  const { userId } = req.params;
  try {
    const conversations = await Conversation.find({ participants: userId }).sort({ updatedAt: -1 });
    // Enrich with product and other user info
    const enriched = await Promise.all(conversations.map(async (conv) => {
      const otherUserId = conv.participants.find(id => id !== userId);
      let product = null;
      let otherUser = null;
      try {
        product = await sanityClient.fetch(
          `*[_type == "productListing" && _id == $id][0]{ title, images }`,
          { id: conv.productId }
        );
      } catch (err) {
        console.error('Sanity product fetch failed:', err.message);
      }
      try {
        otherUser = await sanityClient.fetch(
          `*[_type == "userProfile" && uid == $uid][0]{ fullName, "profileImage": profileImage.asset->url }`,
          { uid: otherUserId }
        );
      } catch (err) {
        console.error('Sanity user fetch failed:', err.message);
      }
      return {
        conversationId: conv._id,
        participants: conv.participants,
        productId: conv.productId,
        productTitle: product?.title || 'Product',
        productImage: product?.images?.[0] || null,
        otherUser: {
          userId: otherUserId,
          fullName: otherUser?.fullName || 'User',
          profileImage: otherUser?.profileImage || null,
        },
        lastUpdated: conv.updatedAt,
      };
    }));
    res.json(Array.isArray(enriched) ? enriched : []);
  } catch (err) {
    console.error('Error in getUserConversations:', err.message);
    res.json([]); // Always return an array to prevent frontend errors
  }
}

module.exports.getUserConversations = getUserConversations;

// Delete a conversation
async function deleteConversation(req, res) {
  const { conversationId } = req.params;
  const { userId } = req.body;

  if (!conversationId || !userId) {
    return res.status(400).json({ error: 'conversationId and userId are required' });
  }

  try {
    // Find the conversation and verify the user is a participant
    const conversation = await Conversation.findById(conversationId);
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({ error: 'You are not authorized to delete this conversation' });
    }

    // Delete the conversation
    await Conversation.findByIdAndDelete(conversationId);

    console.log(`Conversation ${conversationId} deleted by user ${userId}`);
    res.json({ message: 'Conversation deleted successfully' });
  } catch (err) {
    console.error("Error deleting conversation:", err);
    res.status(500).json({
      error: "Failed to delete conversation",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
}

module.exports.deleteConversation = deleteConversation;