import { useTheme } from "@/contexts/ThemeContext";
import type { MiniStoreProduct } from "@/hooks/useMiniStoreProducts";
import { useMemo } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: MiniStoreProduct[];
  onProductPress?: (product: MiniStoreProduct) => void;
}

export function ProductGrid({ products, onProductPress }: ProductGridProps) {
  const { theme, colors } = useTheme();
  const { width } = useWindowDimensions();

  const layout = useMemo(() => {
    // 3 columns layout - consistent sizing
    const cardWidth = (width - 54) / 3;
    const horizontalPadding = 16;
    const columnGap = 9;
    const columns = 3;

    return {
      columns,
      cardWidth,
      horizontalPadding,
      columnGap,
    };
  }, [width]);

  return (
    <View
      style={[
        styles.productsGrid,
        {
          backgroundColor: "#FFFFFF",
          paddingHorizontal: layout.horizontalPadding,
          justifyContent: "flex-start",
        },
      ]}
    >
      {products.map((product, index) => {
        const isLastInRow = (index + 1) % layout.columns === 0;
        const isLastItem = index === products.length - 1;
        return (
          <View
            key={product._id}
            style={[
              styles.productCardWrapper,
              {
                width: layout.cardWidth,
                marginRight: isLastInRow || isLastItem ? 0 : layout.columnGap,
              },
            ]}
          >
            <ProductCard
              product={product}
              onPress={() => onProductPress?.(product)}
              cardWidth={layout.cardWidth}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingTop: 6,
    paddingBottom: 10,
  },
  productCardWrapper: {
    marginBottom: 10,
  },
});
