import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { AddReviewModal } from '@/components/mini-stores/AddReviewModal';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

interface StoreData {
  _id: string;
  name: string;
  category: string;
  logo?: string;
  banner?: string;
  description?: string;
}

export default function StoreReviewScreen() {
  const { alert } = useCustomAlert();
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    if (!id) {
      alert('Error', 'Store ID is required');
      router.back();
      return;
    }

    fetchStoreDetails();
  }, [id]);

  const fetchStoreDetails = async () => {
    try {
      // This would typically fetch from your API
      // For now, we'll use mock data or fetch from Sanity
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/stores/${id}`);
      
      if (response.ok) {
        const data = await response.json();
        setStore(data);
      } else {
        // Fallback to minimal store data
        setStore({
          _id: id as string,
          name: 'Store',
          category: 'Category',
        });
      }
    } catch (error) {
      console.error('Error fetching store details:', error);
      // Fallback to minimal store data
      setStore({
        _id: id as string,
        name: 'Store',
        category: 'Category',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = () => {
    if (!user) {
      alert('Login Required', 'Please login to submit a review');
      return;
    }
    setShowReviewModal(true);
  };

  const handleReviewSuccess = () => {
    setShowReviewModal(false);
    alert(
      'Success!', 
      'Your review has been published successfully!',
      [
        { text: 'OK', onPress: () => router.back() }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading store details...</ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  if (!store) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <IconSymbol name="house.fill" size={48} color={colors.textSecondary} />
          <ThemedText style={[styles.errorText, { color: colors.text }]}>
            Store not found
          </ThemedText>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.tint }]}
            onPress={() => router.back()}
          >
            <ThemedText style={styles.buttonText}>Go Back</ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText style={[styles.headerTitle, { color: colors.text }]}>
          Write a Review
        </ThemedText>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Store Info */}
        <View style={[styles.storeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.storeHeader}>
            <View style={[styles.storeLogo, { backgroundColor: colors.tint }]}>
              <IconSymbol name="storefront.fill" size={32} color="#FFFFFF" />
            </View>
            <View style={styles.storeInfo}>
              <ThemedText style={[styles.storeName, { color: colors.text }]}>
                {store.name}
              </ThemedText>
              <ThemedText style={[styles.storeCategory, { color: colors.textSecondary }]}>
                {store.category}
              </ThemedText>
            </View>
          </View>
          
          {store.description && (
            <ThemedText style={[styles.storeDescription, { color: colors.textSecondary }]}>
              {store.description}
            </ThemedText>
          )}
        </View>

        {/* Review Guidelines */}
        <View style={[styles.guidelinesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ThemedText style={[styles.guidelinesTitle, { color: colors.text }]}>
            Review Guidelines
          </ThemedText>
          <View style={styles.guidelineList}>
            <View style={styles.guidelineItem}>
              <IconSymbol name="checkmark.circle" size={16} color="#10B981" />
              <ThemedText style={[styles.guidelineText, { color: colors.textSecondary }]}>
                Be honest and detailed in your review
              </ThemedText>
            </View>
            <View style={styles.guidelineItem}>
              <IconSymbol name="checkmark.circle" size={16} color="#10B981" />
              <ThemedText style={[styles.guidelineText, { color: colors.textSecondary }]}>
                Focus on your experience with the store
              </ThemedText>
            </View>
            <View style={styles.guidelineItem}>
              <IconSymbol name="checkmark.circle" size={16} color="#10B981" />
              <ThemedText style={[styles.guidelineText, { color: colors.textSecondary }]}>
                Reviews are published immediately
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Write Review Button */}
        <TouchableOpacity
          style={[styles.writeReviewButton, { backgroundColor: colors.tint }]}
          onPress={handleReviewSubmit}
        >
          <IconSymbol name="star.fill" size={20} color="#FFFFFF" />
          <ThemedText style={styles.writeReviewButtonText}>
            Write Your Review
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>

      {/* Review Modal */}
      <AddReviewModal
        visible={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        storeId={store._id}
        storeName={store.name}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 20,
  },
  storeCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  storeLogo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  storeCategory: {
    fontSize: 14,
    fontWeight: '500',
  },
  storeDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  guidelinesCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  guidelinesTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  guidelineList: {
    gap: 12,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  guidelineText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  writeReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  writeReviewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
