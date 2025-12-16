import { useMemo } from 'react';
import type { MiniStoreProduct } from './useMiniStoreProducts';
import type { IconSymbolName } from '@/components/ui/icon-symbol';

export interface Category {
  id: string;
  name: string;
  icon: IconSymbolName;
  count: number;
  value: string;
}

// Category mappings from Sanity schema
const CATEGORY_CONFIG: Record<string, { name: string; icon: IconSymbolName }> = {
  'clothing-fashion': { name: 'Fashion', icon: 'tshirt.fill' },
  'electronics': { name: 'Electronics', icon: 'laptopcomputer' },
  'books': { name: 'Books', icon: 'book.fill' },
  'accessories': { name: 'Accessories', icon: 'bag.fill' },
  'home-garden': { name: 'Home & Garden', icon: 'house.fill' },
  'sports-outdoors': { name: 'Sports', icon: 'sportscourt.fill' },
  'beauty-health': { name: 'Beauty', icon: 'sparkles' },
  'flowers': { name: 'Flowers', icon: 'sparkles' },
  'other': { name: 'Other', icon: 'tag.fill' },
};

export function useMiniStoreCategories(products: MiniStoreProduct[]) {
  return useMemo(() => {
    // Count products per category
    const categoryCounts: Record<string, number> = {};
    let totalCount = 0;

    products.forEach((product) => {
      totalCount++;
      if (product.category) {
        categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
      }
    });

    // Build categories array
    const categories: Category[] = [
      {
        id: 'all',
        name: 'All',
        icon: 'sparkles',
        count: totalCount,
        value: 'all',
      },
    ];

    // Add categories that have products
    Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1]) // Sort by count descending
      .forEach(([categoryValue, count]) => {
        const config = CATEGORY_CONFIG[categoryValue];
        if (config) {
          categories.push({
            id: categoryValue,
            name: config.name,
            icon: config.icon,
            count,
            value: categoryValue,
          });
        }
      });

    return categories;
  }, [products]);
}
