import { useMemo } from 'react';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import type { SortByType } from './types';

export function useFilteredProducts(products: MiniStoreProduct[], category: string, sortBy: SortByType) {
  return useMemo(() => {
    console.log(`🔍 Filtering: ${products.length} products, category: ${category}, sortBy: ${sortBy}`);
    
    // Filter by category
    let filtered = category === 'all' 
      ? products 
      : products.filter(p => p.category === category);
    
    console.log(`📊 Filtered to ${filtered.length} products`);
    
    // Sort products
    const sorted = [...filtered].sort((a, b) => {
      // Always prioritize boosted products
      if (a.boosted && !b.boosted) return -1;
      if (!a.boosted && b.boosted) return 1;
      
      // Then apply the selected sort
      switch (sortBy) {
        case 'recent': 
          // Already sorted by _createdAt desc in query
          return 0;
          
        case 'popular': 
          // Sort by store rating (higher is better)
          const ratingA = a.store?.rating || 0;
          const ratingB = b.store?.rating || 0;
          return ratingB - ratingA;
          
        case 'price-low': 
          const priceLowA = a.discountedPrice || a.price;
          const priceLowB = b.discountedPrice || b.price;
          return priceLowA - priceLowB;
          
        case 'price-high': 
          const priceHighA = a.discountedPrice || a.price;
          const priceHighB = b.discountedPrice || b.price;
          return priceHighB - priceHighA;
          
        default: 
          return 0;
      }
    });
    
    return sorted;
  }, [products, category, sortBy]);
}
