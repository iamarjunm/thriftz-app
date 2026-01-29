import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import Constants from "expo-constants";

export const sanityClient = createClient({
  projectId: Constants.expoConfig?.extra?.sanityProjectId,
  dataset: Constants.expoConfig?.extra?.sanityDataset,
  apiVersion: Constants.expoConfig?.extra?.sanityApiVersion,
  token: Constants.expoConfig?.extra?.sanityToken,
  useCdn: false, // Set to false for real-time updates
});

// Image URL builder
const builder = imageUrlBuilder(sanityClient);

// Helper to generate image URLs from Sanity image assets
export function urlFor(source: any) {
  return builder.image(source);
}

// Helper to get optimized image URL with width/height
export function getImageUrl(source: any, width?: number, height?: number) {
  if (!source) return null;

  // If source is already a URL string, return it as-is
  if (typeof source === "string") {
    // If it's already a full URL with query params, return it
    if (source.includes("?")) {
      return source;
    }
    // If it's a Sanity URL without dimensions, add them if provided
    if (source.includes("cdn.sanity.io") && width && height) {
      const separator = source.includes("?") ? "&" : "?";
      return `${source}${separator}w=${width}&h=${height}`;
    }
    return source;
  }

  // If source is a Sanity image reference object, use the builder
  let urlBuilder = builder.image(source);

  if (width) {
    urlBuilder = urlBuilder.width(width);
  }

  if (height) {
    urlBuilder = urlBuilder.height(height);
  }

  return urlBuilder.url();
}

// Helper function to create or update user profile in Sanity
export const createUserProfile = async (userData: {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  profileImage?: string;
  collegeId?: string;
}) => {
  try {
    // Check if user already exists
    const existingUser = await sanityClient.fetch(
      `*[_type == "userProfile" && uid == $uid][0]`,
      { uid: userData.uid },
    );

    if (existingUser) {
      // Update existing user
      return await sanityClient
        .patch(existingUser._id)
        .set({
          fullName: userData.fullName,
          email: userData.email,
          ...(userData.phone && { phone: userData.phone }),
          ...(userData.collegeId && {
            college: {
              _type: "reference",
              _ref: userData.collegeId,
            },
          }),
        })
        .commit();
    } else {
      // Create new user profile
      return await sanityClient.create({
        _type: "userProfile",
        uid: userData.uid,
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone || "",
        ...(userData.collegeId && {
          college: {
            _type: "reference",
            _ref: userData.collegeId,
          },
        }),
        joinedDate: new Date().toISOString(),
        monthlyListingsUsed: 0,
        monthlyProductAdsUsed: 0,
        lastListingReset: new Date().toISOString(),
        extraListingsPurchased: 0,
      });
    }
  } catch (error) {
    console.error("Error creating/updating user profile:", error);
    throw error;
  }
};

// Helper function to get user profile from Sanity
export const getUserProfile = async (uid: string) => {
  try {
    const user = await sanityClient.fetch(
      `*[_type == "userProfile" && uid == $uid][0]{
        _id,
        uid,
        fullName,
        email,
        phone,
        "profileImageUrl": profileImage.asset->url,
        bio,
        socialLinks,
        joinedDate,
        college->{
          _id,
          name,
          emailDomain
        },
        currentSubscription->{
          _id,
          subscriptionTier->{
            name,
            monthlyListings,
            monthlyProductAds
          },
          startDate,
          endDate,
          status
        },
        monthlyListingsUsed,
        monthlyProductAdsUsed,
        lastListingReset,
        extraListingsPurchased
      }`,
      { uid },
    );
    return user;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
};

// Helper function to update user profile
export const updateUserProfile = async (uid: string, data: any) => {
  try {
    const user = await sanityClient.fetch(
      `*[_type == "userProfile" && uid == $uid][0]`,
      { uid },
    );

    if (!user) {
      throw new Error("User not found");
    }

    return await sanityClient.patch(user._id).set(data).commit();
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};
