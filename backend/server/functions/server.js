const http = require('http');
const path = require('path');
const app = require('./app');
const { connectMongo } = require('./config/mongo');
const { Message, Conversation } = require('./utils/chatUtils');
const { Server } = require('socket.io');
const admin = require('firebase-admin');

// Load environment variables from backend directory (Docker context)
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const PORT = 5000;

// Create HTTP server
const server = http.createServer(app);

// Set up Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    credentials: false,
  },
});

// Make io available to routes via app
app.locals.io = io;

if (!admin.apps.length) {
  admin.initializeApp();
}

io.use(async (socket, next) => {
  try {
    const rawAuthHeader =
      typeof socket.handshake.headers?.authorization === 'string' ? socket.handshake.headers.authorization : '';
    const token =
      socket.handshake.auth?.token || (rawAuthHeader ? rawAuthHeader.replace(/^Bearer\s+/i, '') : null);

    if (!token) return next(new Error('Authentication required'));

    const decoded = await admin.auth().verifyIdToken(String(token));
    socket.user = { uid: String(decoded.uid), email: decoded.email || null };
    return next();
  } catch (e) {
    return next(new Error('Invalid or expired token'));
  }
});

// Socket.IO events
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  const uid = String(socket.user?.uid || '');
  if (uid) {
    socket.join(`user:${uid}`);
  }

  // Join a conversation room
  socket.on('join-conversation', async ({ conversationId }, ack) => {
    try {
      if (!uid) return typeof ack === 'function' && ack({ success: false, error: 'Authentication required' });
      if (!conversationId) return typeof ack === 'function' && ack({ success: false, error: 'conversationId required' });

      const conv = await Conversation.findById(String(conversationId)).lean();
      if (!conv) return typeof ack === 'function' && ack({ success: false, error: 'Conversation not found' });
      if (!Array.isArray(conv.participants) || !conv.participants.includes(uid)) {
        return typeof ack === 'function' && ack({ success: false, error: 'Forbidden' });
      }

      socket.join(String(conversationId));
      return typeof ack === 'function' && ack({ success: true });
    } catch (e) {
      return typeof ack === 'function' && ack({ success: false, error: e.message || 'Failed to join' });
    }
  });

  // Handle sending a message via Socket.IO with optimized performance and immediate delivery
  socket.on('send-message', async (messageData, ack) => {
    console.log('Received send-message event:', messageData);
    
    if (!messageData || !messageData.conversationId) {
      if (typeof ack === 'function') {
        ack({ success: false, error: 'Invalid message data' });
      }
      return;
    }

    const { conversationId, senderId, receiverId, message, type, productId, requestId, id: tempId } = messageData;

    if (!uid || String(senderId) !== uid) {
      if (typeof ack === 'function') ack({ success: false, error: 'Forbidden', tempId });
      return;
    }

    // Create message data for database
    const dbMessageData = {
      conversationId,
      senderId,
      receiverId,
      message: message ? message.trim() : '',
      status: 'sent',
      type: type || 'product',
      timestamp: new Date(),
    };

    // Set the appropriate ID field
    if (productId) dbMessageData.productId = productId;
    if (requestId) dbMessageData.requestId = requestId;

    try {
      // Check if conversation exists
      const conv = await Conversation.findById(String(conversationId)).lean();
      if (!conv) {
        if (typeof ack === 'function') ack({ success: false, error: 'Conversation not found', tempId });
        return;
      }
      if (!Array.isArray(conv.participants) || !conv.participants.includes(uid)) {
        if (typeof ack === 'function') ack({ success: false, error: 'Forbidden', tempId });
        return;
      }

      // Send immediate optimistic acknowledgment
      if (typeof ack === 'function') {
        ack({ 
          success: true, 
          tempId,
          status: 'sending'
        });
      }

      // Create the complete message object for immediate broadcasting
      const messageWithId = {
        ...dbMessageData,
        id: tempId, // Use tempId initially for immediate delivery
        _id: tempId,
        timestamp: new Date().toISOString(),
        status: 'sent',
        tempId
      };

      // IMMEDIATE BROADCAST - Don't wait for database save
      console.log('Broadcasting message immediately to conversation:', conversationId);
      io.to(conversationId).emit('receive-message', messageWithId);
      
      // Also notify both users' conversation lists immediately
      io.to(`user:${senderId}`).emit('conversation-updated', {
        conversationId: String(conversationId),
        lastMessage: dbMessageData.message,
        lastUpdated: messageWithId.timestamp,
      });
      io.to(`user:${receiverId}`).emit('conversation-updated', {
        conversationId: String(conversationId),
        lastMessage: dbMessageData.message,
        lastUpdated: messageWithId.timestamp,
      });

      // Save to database in background (non-blocking)
      setImmediate(async () => {
        try {
          const newMessage = await Message.create(dbMessageData);
          console.log('Message saved to database with ID:', newMessage._id);
          
          // Update conversation metadata (fire and forget)
          Conversation.findByIdAndUpdate(
            String(conversationId),
            {
              lastMessage: dbMessageData.message,
              lastUpdated: new Date(),
            },
            { new: true, timestamps: false }
          ).catch(console.error);

          // Optional: Send confirmation with real ID if needed
          const confirmedMessage = {
            ...messageWithId,
            id: newMessage._id.toString(),
            _id: newMessage._id.toString(),
            timestamp: newMessage.timestamp.toISOString(),
            status: 'delivered',
          };
          
          // Broadcast confirmed message (will replace temp message)
          io.to(conversationId).emit('receive-message', confirmedMessage);
          
        } catch (dbError) {
          console.error('Failed to save message to database:', dbError);
          // Send error notification
          socket.emit('message-error', { 
            error: 'Message saved but delivery failed',
            tempId,
            status: 'error'
          });
        }
      });

    } catch (err) {
      console.error('Error in send-message handler:', err);
      if (typeof ack === 'function') {
        ack({ success: false, error: err.message, tempId });
      }
      // Send error to sender only
      socket.emit('message-error', { 
        error: 'Failed to send message',
        tempId,
        status: 'error'
      });
    }
  });

  // Handle typing indicators
  socket.on('typing', ({ conversationId, userId, isTyping }) => {
    socket.to(conversationId).emit('user-typing', { userId, isTyping });
  });

  // Fast path: fetch messages via socket
  socket.on('get-messages', async ({ conversationId, limit = 200 }, ack) => {
    try {
      if (!conversationId) {
        return typeof ack === 'function' && ack({ success: false, error: 'conversationId required' });
      }

      if (!uid) return typeof ack === 'function' && ack({ success: false, error: 'Authentication required' });
      const conv = await Conversation.findById(String(conversationId)).lean();
      if (!conv) return typeof ack === 'function' && ack({ success: false, error: 'Conversation not found' });
      if (!Array.isArray(conv.participants) || !conv.participants.includes(uid)) {
        return typeof ack === 'function' && ack({ success: false, error: 'Forbidden' });
      }

      const query = Message.find({ conversationId }).sort({ timestamp: 1 });
      if (limit && Number.isFinite(limit)) query.limit(Math.max(1, Math.min(1000, limit)));
      const docs = await query.lean();

      const out = docs.map(m => ({
        ...m,
        id: m._id.toString(),
        _id: m._id.toString(),
        timestamp: m.timestamp instanceof Date ? m.timestamp.toISOString() : new Date(m.timestamp).toISOString(),
      }));
      if (typeof ack === 'function') ack({ success: true, messages: out });
    } catch (e) {
      if (typeof ack === 'function') ack({ success: false, error: e.message });
    }
  });

  // Fast path: fetch conversations for a user
  socket.on('get-conversations-for-user', async ({ userId, limit = 100 }, ack) => {
    try {
      if (!userId) return typeof ack === 'function' && ack({ success: false, error: 'userId required' });
      if (!uid || String(userId) !== uid) {
        return typeof ack === 'function' && ack({ success: false, error: 'Forbidden' });
      }
      const query = Conversation.find({ participants: userId }).sort({ lastUpdated: -1 });
      if (limit && Number.isFinite(limit)) query.limit(Math.max(1, Math.min(500, limit)));
      const docs = await query.lean();

      const out = docs.map(c => ({
        ...c,
        conversationId: c._id.toString(),
        _id: c._id.toString(),
        lastUpdated: c.lastUpdated instanceof Date ? c.lastUpdated.toISOString() : new Date(c.lastUpdated).toISOString(),
      }));
      if (typeof ack === 'function') ack({ success: true, conversations: out });
    } catch (e) {
      if (typeof ack === 'function') ack({ success: false, error: e.message });
    }
  });

  // Fast path: unread counts for user
  socket.on('get-unread-count', async ({ userId }, ack) => {
    try {
      if (!userId) return typeof ack === 'function' && ack({ success: false, error: 'userId required' });
      if (!uid || String(userId) !== uid) {
        return typeof ack === 'function' && ack({ success: false, error: 'Forbidden' });
      }
      const unreadMessages = await Message.find({ receiverId: userId, status: { $ne: 'read' } }).lean();

      const totalUnread = unreadMessages.length;
      const conversations = {};
      unreadMessages.forEach(msg => {
        conversations[msg.conversationId] = (conversations[msg.conversationId] || 0) + 1;
      });
      if (typeof ack === 'function') ack({ success: true, totalUnread, conversations });
    } catch (e) {
      if (typeof ack === 'function') ack({ success: false, error: e.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Connect to MongoDB and start server
connectMongo().then((mongoConnected) => {
  if (mongoConnected) {
    console.log('Server started with MongoDB support');
  } else {
    console.log('Server started without MongoDB (chat features will be limited)');
  }
  
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
  });
});
