// --- MINI STORES TYPES ---

export type SortByType = 'relevance' | 'popular' | 'price-low' | 'price-high';

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  category: string;
  seller: string;
  rating: number;
  reviews: number;
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  isWishlisted?: boolean;
}
