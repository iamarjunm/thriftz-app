import { sanityClient } from '@/lib/sanity';

// Enhanced search function that includes keyword matching
export const searchProductsByKeyword = async (keyword: string, collegeId?: string) => {
  try {
    const query = `
      *[_type == "productListing" && !isAvailable != true && (!defined(approvalStatus) || approvalStatus == "approved") ${
        collegeId ? `&& seller->college._ref == "${collegeId}"` : ""
      } && (
        title match $keyword || 
        description match $keyword || 
        tags match $keyword ||
        category match $keyword
      )] | order(_createdAt desc) {
        _id,
        _createdAt,
        _updatedAt,
        title,
        slug,
        description,
        category,
        condition,
        listingType,
        price,
        rentalRate,
        productAge,
        images,
        isAnonymous,
        anonymousName,
        seller->{
          _id,
          uid,
          fullName,
          profileImage,
          email,
          phone,
          college->{
            _id,
            name
          }
        },
        college->{
          _id,
          name
        },
        location,
        tags,
        isAvailable,
        expirationDate,
        isBoosted
      }
    `;

    const results = await sanityClient.fetch(query, { 
      keyword: `*${keyword}*` // Wildcard search for partial matches
    });

    return results || [];
  } catch (error) {
    console.error('Error searching products by keyword:', error);
    return [];
  }
};

// Function to get all unique keywords from products (for analytics/suggestions)
export const getAllProductKeywords = async (collegeId?: string) => {
  try {
    const query = `
      *[_type == "productListing" && !isAvailable != true && (!defined(approvalStatus) || approvalStatus == "approved") ${
        collegeId ? `&& seller->college._ref == "${collegeId}"` : ""
      }] {
        tags[]
      }
    `;

    const results = await sanityClient.fetch(query);
    
    // Flatten and deduplicate all tags
    const allTags = results
      .flatMap((product: any) => product.tags || [])
      .filter((tag: string) => tag && tag.trim() !== '')
      .map((tag: string) => tag.toLowerCase().trim());
    
    // Remove duplicates and return
    return [...new Set(allTags)];
  } catch (error) {
    console.error('Error getting product keywords:', error);
    return [];
  }
};

// Function to create a keyword search event (for tracking analytics)
export const createKeywordSearchEvent = async (keyword: string, userId?: string, resultsCount?: number) => {
  try {
    await sanityClient.create({
      _type: 'keywordSearch',
      keyword: keyword.toLowerCase().trim(),
      userId: userId || null,
      resultsCount: resultsCount || 0,
      searchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error creating keyword search event:', error);
  }
};

// Function to get popular keywords (for suggestions)
export const getPopularKeywords = async (collegeId?: string, limit: number = 10) => {
  try {
    const query = `
      *[_type == "keywordSearch" ${
        collegeId ? `&& user->college._ref == "${collegeId}"` : ""
      }] | group(keyword) | order(count desc) [0...${limit}] {
        keyword,
        count
      }
    `;

    const results = await sanityClient.fetch(query);
    return results || [];
  } catch (error) {
    console.error('Error getting popular keywords:', error);
    return [];
  }
};
