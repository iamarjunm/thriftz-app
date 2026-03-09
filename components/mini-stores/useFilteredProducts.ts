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
      // 1. Always prioritize boosted products first
      if (a.boosted && !b.boosted) return -1;
      if (!a.boosted && b.boosted) return 1;

      // If both are boosted, sort by boost date (most recent first)
      if (a.boosted && b.boosted) {
        return (
          new Date(b.boostedAt || 0).getTime() -
          new Date(a.boostedAt || 0).getTime()
        );
      }

      // 2. Then apply the selected sort
      switch (sortBy) {
        case "relevance":
          return (
            new Date(b._createdAt || 0).getTime() -
            new Date(a._createdAt || 0).getTime()
          );

        case "popular":
          // Use store rating and review count as popularity proxies
          const scoreA = (a.store?.rating || 0) * 10 + (a.stock > 0 ? 1 : 0);
          const scoreB = (b.store?.rating || 0) * 10 + (b.stock > 0 ? 1 : 0);
          return scoreB - scoreA;

        case "price-low": {
          const priceA = a.discountedPrice || a.price;
          const priceB = b.discountedPrice || b.price;
          return priceA - priceB;
        }

        case "price-high": {
          const priceA = a.discountedPrice || a.price;
          const priceB = b.discountedPrice || b.price;
          return priceB - priceA;
        }

        default:
          return (
            new Date(b._createdAt || 0).getTime() -
            new Date(a._createdAt || 0).getTime()
          );
      }
    });

    return sorted;
  }, [products, category, sortBy]);
}
