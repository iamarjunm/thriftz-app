import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: 'd1luwhf2',
  dataset: 'production',
  apiVersion: '2024-01-01',
  token: 'skjrxgsL8YXlkxiwYXTISMRU3FLKyeGSboaLyd9ZnnFcdfP3EPrs750y3vaOilG8GxOcQEd8E7epCuDOeRD9T5oopG0H8gupZKwfyRAp46anXfxdkiL9Twx4cqK1hEmqyVZnNkb05D3hKbIqPM2v83SKQALjTsKKPJ5KVVD6igX6R3ZWDzX0',
  useCdn: false,
});

// Create a product review in Sanity
export async function createProductReview(reviewData: {
  productId: string;
  storeId: string;
  rating: number;
  title: string;
  comment: string;
  reviewer: {
    name: string;
    email: string;
    userId?: string;
    profileImage?: any;
  };
  tags?: string[];
}) {
  try {
    console.log('Creating product review in Sanity with data:', reviewData);
    
    const doc = {
      _type: 'miniStoreProductReview',
      product: {
        _type: 'reference',
        _ref: reviewData.productId,
      },
      store: {
        _type: 'reference',
        _ref: reviewData.storeId,
      },
      reviewer: {
        name: reviewData.reviewer.name,
        email: reviewData.reviewer.email,
        userId: reviewData.reviewer.userId,
        profileImage: reviewData.reviewer.profileImage,
      },
      rating: reviewData.rating,
      title: reviewData.title,
      comment: reviewData.comment,
      isVerifiedPurchase: false,
      isApproved: true, // Auto-approve reviews
      isHelpful: 0,
      tags: reviewData.tags || [],
      _createdAt: new Date().toISOString(),
    };

    console.log('Sanity product document to create:', doc);

    const result = await sanityClient.create(doc);
    console.log('Product review created in Sanity:', result);
    return result;
  } catch (error) {
    console.error('Error creating product review in Sanity:', error);
    throw error;
  }
}

// Create a store review in Sanity
export async function createStoreReview(reviewData: {
  storeId: string;
  rating: number;
  title: string;
  comment: string;
  reviewer: {
    name: string;
    email: string;
    userId?: string;
    profileImage?: any;
  };
  tags?: string[];
}) {
  try {
    console.log('Creating store review in Sanity with data:', reviewData);
    
    const doc = {
      _type: 'miniStoreReview',
      store: {
        _type: 'reference',
        _ref: reviewData.storeId,
      },
      reviewer: {
        name: reviewData.reviewer.name,
        email: reviewData.reviewer.email,
        userId: reviewData.reviewer.userId,
        profileImage: reviewData.reviewer.profileImage,
      },
      rating: reviewData.rating,
      title: reviewData.title,
      comment: reviewData.comment,
      isVerifiedPurchase: false,
      isApproved: true, // Auto-approve reviews
      isHelpful: 0,
      tags: reviewData.tags || [],
      _createdAt: new Date().toISOString(),
    };

    console.log('Sanity document to create:', doc);

    const result = await sanityClient.create(doc);
    console.log('Store review created in Sanity:', result);
    return result;
  } catch (error) {
    console.error('Error creating store review in Sanity:', error);
    throw error;
  }
}

// Update helpful count for a review
export async function updateReviewHelpfulCount(reviewId: string, helpfulCount: number) {
  try {
    const result = await sanityClient.patch(reviewId)
      .set({ isHelpful: helpfulCount });
    return result;
  } catch (error) {
    console.error('Error updating review helpful count in Sanity:', error);
    throw error;
  }
}
