import { ScrollView, StyleSheet, View } from 'react-native';
import { StoreCard } from '@/components/mini-stores/StoreCard';
import { useTheme } from '@/contexts/ThemeContext';

interface Store {
  id: string;
  name: string;
  category: string;
  productsCount: number;
  rating: number;
  logo: string;
  banner: string;
}

const STORES: Store[] = [
  { 
    id: '1', 
    name: 'BookHub MUJ', 
    category: 'Books & Stationery',
    productsCount: 45,
    rating: 4.8,
    logo: 'https://via.placeholder.com/80',
    banner: 'https://via.placeholder.com/320x100/7B61FF/FFFFFF?text=BookHub+MUJ',
  },
  { 
    id: '2', 
    name: 'TechDeals', 
    category: 'Electronics',
    productsCount: 32,
    rating: 4.9,
    logo: 'https://via.placeholder.com/80',
    banner: 'https://via.placeholder.com/320x100/F56565/FFFFFF?text=TechDeals',
  },
  { 
    id: '3', 
    name: 'Fashion Junction', 
    category: 'Fashion & Apparel',
    productsCount: 67,
    rating: 4.7,
    logo: 'https://via.placeholder.com/80',
    banner: 'https://via.placeholder.com/320x100/F472B6/FFFFFF?text=Fashion+Junction',
  },
  { 
    id: '4', 
    name: 'Cycle World', 
    category: 'Cycles & Accessories',
    productsCount: 28,
    rating: 4.6,
    logo: 'https://via.placeholder.com/80',
    banner: 'https://via.placeholder.com/320x100/FFD86E/FFFFFF?text=Cycle+World',
  },
];

export function FeaturedStores() {
  const { colors } = useTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {STORES.map((store) => (
        <View key={store.id} style={styles.storeCardWrapper}>
          <StoreCard
            id={store.id}
            name={store.name}
            category={store.category}
            productsCount={store.productsCount}
            rating={store.rating}
            logo={store.logo}
            banner={store.banner}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingVertical: 8,
  },
  storeCardWrapper: {
    width: 280,
  },
});

