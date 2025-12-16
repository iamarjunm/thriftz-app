import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';

interface MiniStoresHeaderProps {
  scrollY: Animated.Value;
  onSearchPress: () => void;
}

export function MiniStoresHeader({ scrollY, onSearchPress }: MiniStoresHeaderProps) {
  const router = useRouter();
  
  // Improved smooth animations
  const headerHeight = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [160, 100],
    extrapolate: 'clamp',
  });

  const titleOpacity = scrollY.interpolate({
    inputRange: [0, 30, 60],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp',
  });

  const titleHeight = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [52, 0],
    extrapolate: 'clamp',
  });

  const searchBarScale = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0.98],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[styles.headerWrapper, { height: headerHeight }]}>
      <LinearGradient
        colors={['#7B61FF', '#8D72FF', '#9C8BFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        {/* Collapsing Title Section */}
        <Animated.View 
          style={[
            styles.headerTop,
            {
              height: titleHeight,
              opacity: titleOpacity,
              overflow: 'hidden',
            }
          ]}
        >
          <View style={styles.titleRow}>
            <View style={styles.logoContainer}>
              <IconSymbol name="storefront.fill" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.headerTitle}>Mini Stores</Text>
            </View>
          </View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.headerIconButton}
              onPress={() => router.push('/wishlist')}
              activeOpacity={0.7}
            >
              <IconSymbol name="heart.fill" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.headerIconButton}
              onPress={() => router.push('/messages')}
              activeOpacity={0.7}
            >
              <IconSymbol name="bell.fill" size={20} color="#FFFFFF" />
              <View style={styles.notificationDot} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Always Visible Search Bar with Scale Animation */}
        <Animated.View 
          style={[
            styles.searchWrapper,
            {
              transform: [{ scale: searchBarScale }],
            }
          ]}
        >
          <TouchableOpacity
            style={styles.searchBar}
            activeOpacity={0.7}
            onPress={onSearchPress}
          >
            <View style={styles.searchLeft}>
              <View style={styles.searchIconContainer}>
                <IconSymbol name="magnifyingglass" size={18} color="#7B61FF" />
              </View>
              <View style={styles.searchTextContainer}>
                <Text style={styles.searchPlaceholder}>Search products or stores...</Text>
              </View>
            </View>
            
            <View style={styles.searchRight}>
              <View style={styles.filterButton}>
                <IconSymbol name="line.3.horizontal.decrease" size={16} color="#7B61FF" />
              </View>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    overflow: 'hidden',
  },
  headerGradient: {
    flex: 1,
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 10,
    justifyContent: 'flex-end',
  },
  headerTop: {
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerActions: {
    position: 'absolute',
    top: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  headerIconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchWrapper: {
    paddingBottom: 6,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    height: 56,
    shadowColor: '#7B61FF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  searchIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(123, 97, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  searchTextContainer: {
    flex: 1,
  },
  searchPlaceholder: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    letterSpacing: -0.2,
  },
  searchHint: {
    fontSize: 11,
    fontWeight: '500',
    color: '#9CA3AF',
    marginTop: 2,
  },
  searchRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(123, 97, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Mini icons that appear when search shrinks
  iconsMiniContainer: {
    overflow: 'hidden',
  },
  iconsMini: {
    flexDirection: 'row',
    gap: 8,
    paddingLeft: 8,
  },
  iconMini: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    position: 'relative',
  },
  notificationDotMini: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F472B6',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  badgeMini: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#F472B6',
    borderRadius: 8,
    minWidth: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  badgeTextMini: {
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
