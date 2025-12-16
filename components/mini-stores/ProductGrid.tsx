import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { ProductCard } from './ProductCard';
import type { MiniStoreProduct } from '@/hooks/useMiniStoreProducts';
import { useTheme } from '@/contexts/ThemeContext';
import { useMemo } from 'react';

interface ProductGridProps {
  products: MiniStoreProduct[];
  onProductPress?: (product: MiniStoreProduct) => void;
}

export function ProductGrid({ products, onProductPress }: ProductGridProps) {
  const { theme, colors } = useTheme();
  const { width } = useWindowDimensions();

  const layout = useMemo(() => {
    const horizontalPadding = 16;
    const columnGap = 16;
    const minimumCardWidth = 180;

  const availableWidth = Math.max(width - horizontalPadding * 2, minimumCardWidth);
  const columns = Math.max(2, Math.floor((availableWidth + columnGap) / (minimumCardWidth + columnGap)));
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
    paddingTop: 12,
  },
  productCardWrapper: {
    marginBottom: 18,
  },
});
