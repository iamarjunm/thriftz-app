import { View, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useMemo } from 'react';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/contexts/ThemeContext';
import { ProductCard, Product } from './ProductCard';

interface ProductsGridProps {
  products: Product[];
  title: string;
  onViewAll?: () => void;
  onProductPress?: (product: Product) => void;
}

export function ProductsGrid({ products, title, onViewAll, onProductPress }: ProductsGridProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();

  const layout = useMemo(() => {
    const horizontalPadding = 16;
    const columnGap = 12; // Reduced gap for more compact layout
    const minimumCardWidth = 140; // Reduced minimum width to fit more cards
    const maxColumns = 6; // Increased max columns for larger screens

    const availableWidth = Math.max(width - horizontalPadding * 2, minimumCardWidth);
    let columns = Math.max(2, Math.floor((availableWidth + columnGap) / (minimumCardWidth + columnGap)));
    columns = Math.min(columns, maxColumns);
    const cardWidth = (availableWidth - columnGap * (columns - 1)) / columns;

    return {
      columns,
      cardWidth,
      columnGap,
      horizontalPadding,
    };
  }, [width]);

  return (
    <View style={styles.productsSection}>
      <View style={styles.sectionHeader}>
        <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </ThemedText>
        {onViewAll && (
          <TouchableOpacity onPress={onViewAll}>
            <ThemedText style={[styles.viewAllText, { color: colors.tint }]}>View All</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.productsGrid, { paddingHorizontal: layout.horizontalPadding }]}>
        {products.map((product, index) => {
          const isLastInRow = (index + 1) % layout.columns === 0;
          const isLastItem = index === products.length - 1;
          return (
            <View
              key={product.id}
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
    </View>
  );
}

const styles = StyleSheet.create({
  productsSection: {
    paddingTop: 20,
    paddingBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  viewAllText: {
    fontWeight: '600',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 8,
    justifyContent: 'flex-start',
  },
  productCardWrapper: {
    marginBottom: 16,
  },
});
