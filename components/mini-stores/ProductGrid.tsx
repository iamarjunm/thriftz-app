import { useTheme } from '@/contexts/ThemeContext';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: MiniStoreProduct[];
  onProductPress?: (product: MiniStoreProduct) => void;
}

export function ProductGrid({ products, onProductPress }: ProductGridProps) {
  const { theme, colors } = useTheme();
  const { width } = useWindowDimensions();

  const layout = useMemo(() => {
    const horizontalPadding = 12; // Reduced from 16 to 12 for more compact layout
    const columnGap = 12; // Reduced gap between items
    const minimumCardWidth = 80; // Reduced minimum width to fit 4 items

    const availableWidth = width - horizontalPadding * 2;
    // Always use 4 columns if possible, otherwise fall back to 3 or 2
    const columns = Math.min(4, Math.max(2, Math.floor((availableWidth + columnGap) / (minimumCardWidth + columnGap))));
    const cardWidth = (availableWidth - columnGap * (columns - 1)) / columns;

    return {
      columns,
      cardWidth,
      horizontalPadding,
      columnGap,
    };
  }, [width]);
  
  return (
    <View style={[styles.productsGrid, { 
      backgroundColor: theme === 'dark' ? colors.background : '#F9FAFB',
      paddingHorizontal: layout.horizontalPadding,
      justifyContent: 'flex-start',
    }]}>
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
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 8,
    paddingBottom: 8,
  },
  productCardWrapper: {
    marginBottom: 12, // Reduced from 18 to 12 for more compact vertical spacing
  },
});
