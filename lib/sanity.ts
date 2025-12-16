import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import Constants from 'expo-constants';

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
}) => {
  try {
    // Check if user already exists
    const existingUser = await sanityClient.fetch(
      `*[_type == "userProfile" && uid == $uid][0]`,
      { uid: userData.uid }
    );

    if (existingUser) {
      // Update existing user
      return await sanityClient
        .patch(existingUser._id)
        .set({
          fullName: userData.fullName,
          email: userData.email,
          ...(userData.phone && { phone: userData.phone }),
        })
        .commit();
    } else {
      // Create new user profile
      return await sanityClient.create({
        _type: 'userProfile',
        uid: userData.uid,
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone || '',
        joinedDate: new Date().toISOString(),
        monthlyListingsUsed: 0,
        monthlyProductAdsUsed: 0,
        lastListingReset: new Date().toISOString(),
        extraListingsPurchased: 0,
      });
    }
  } catch (error) {
    console.error('Error creating/updating user profile:', error);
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
      { uid }
    );
    return user;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

// Helper function to update user profile
export const updateUserProfile = async (uid: string, data: any) => {
  try {
    const user = await sanityClient.fetch(
      `*[_type == "userProfile" && uid == $uid][0]`,
      { uid }
    );

    if (!user) {
      throw new Error('User not found');
    }

    return await sanityClient
      .patch(user._id)
      .set(data)
      .commit();
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};
