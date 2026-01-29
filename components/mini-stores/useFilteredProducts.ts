import type { MiniStoreProduct } from "@/hooks/useMiniStoreProducts";
import { useMemo } from "react";
import type { SortByType } from "./types";

export function useFilteredProducts(
  products: MiniStoreProduct[],
  category: string,
  sortBy: SortByType,
) {
  return useMemo(() => {
    console.log(
      `🔍 Filtering: ${products.length} products, category: ${category}, sortBy: ${sortBy}`,
    );

    // Filter by category
    let filtered =
      category === "all"
        ? products
        : products.filter((p) => p.category === category);

    console.log(`📊 Filtered to ${filtered.length} products`);

    // Sort products
    const sorted = [...filtered].sort((a, b) => {
      // Always prioritize boosted products first
      if (a.boosted && !b.boosted) return -1;
      if (!a.boosted && b.boosted) return 1;

      // Then apply the selected sort
      switch (sortBy) {
        case "recent":
          // Sort by creation date (newest first)
          return (
            new Date(b._createdAt || 0).getTime() -
            new Date(a._createdAt || 0).getTime()
          );

        case "popular":
          // Products with store rating (orders/reviews) come first, then randomize the rest
          const ratingA = a.store?.rating || 0;
          const ratingB = b.store?.rating || 0;

          // Both have ratings - prioritize higher rating
          if (ratingA > 0 && ratingB > 0) {
            return ratingB - ratingA;
          }

          // One has rating, one doesn't - rated product comes first
          if (ratingA > 0 && ratingB === 0) return -1;
          if (ratingA === 0 && ratingB > 0) return 1;

          // Neither has ratings - randomize
          return Math.random() - 0.5;

        case "price-low":
          const priceLowA = a.discountedPrice || a.price;
          const priceLowB = b.discountedPrice || b.price;
          return priceLowA - priceLowB;

        case "price-high":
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
