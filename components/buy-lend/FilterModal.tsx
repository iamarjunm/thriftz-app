import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';

export interface FilterOptions {
  sortBy: 'recent' | 'price-low' | 'price-high' | 'name';
  categories: string[];
  type: 'all' | 'sell' | 'lend';
  priceRange: { min: string; max: string };
  rentalPriceRange: { min: string; max: string };
  condition: string[];
  negotiable: 'all' | 'yes' | 'no';
  location: string[];
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onApplyFilters: (filters: FilterOptions) => void;
}

const CATEGORIES = [
  'Electronics',
  'Furniture',
  'Books',
  'Clothing',
  'Vehicles',
  'Musical',
  'Sports',
  'Others',
];

const CONDITIONS = ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair'];

const LOCATIONS = [
  'Campus North',
  'Campus South',
  'Campus East',
  'Campus West',
];

export function FilterModal({ visible, onClose, filters, onApplyFilters }: FilterModalProps) {
  const { colors, isDark } = useTheme();
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: FilterOptions = {
      sortBy: 'recent',
      categories: [],
      type: 'all',
      priceRange: { min: '', max: '' },
      rentalPriceRange: { min: '', max: '' },
      condition: [],
      negotiable: 'all',
      location: [],
    };
    setLocalFilters(resetFilters);
  };

  const toggleCategory = (category: string) => {
    setLocalFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category],
    }));
  };

  const toggleCondition = (condition: string) => {
    setLocalFilters(prev => ({
      ...prev,
      condition: prev.condition.includes(condition)
        ? prev.condition.filter(c => c !== condition)
        : [...prev.condition, condition],
    }));
  };

  const toggleLocation = (location: string) => {
    setLocalFilters(prev => ({
      ...prev,
      location: prev.location.includes(location)
        ? prev.location.filter(l => l !== location)
        : [...prev.location, location],
    }));
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Filters</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={[styles.closeText, { color: colors.text }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Sort By */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Sort By</Text>
              <View style={styles.chipsRow}>
                {[
                  { value: 'recent', label: 'Most Recent' },
                  { value: 'price-low', label: 'Price: Low to High' },
                  { value: 'price-high', label: 'Price: High to Low' },
                  { value: 'name', label: 'Name (A-Z)' },
                ].map(option => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.chip,
                      { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                      localFilters.sortBy === option.value && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => setLocalFilters(prev => ({ ...prev, sortBy: option.value as any }))}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: isDark ? colors.textSecondary : '#666' },
                        localFilters.sortBy === option.value && { color: '#fff' },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Type (Buy/Sell or Borrow/Lend) */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Listing Type</Text>
              <View style={styles.chipsRow}>
                {[
                  { value: 'all', label: 'All' },
                  { value: 'sell', label: 'For Sale' },
                  { value: 'lend', label: 'For Rent' },
                ].map(option => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.chip,
                      { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                      localFilters.type === option.value && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => setLocalFilters(prev => ({ ...prev, type: option.value as any }))}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: isDark ? colors.textSecondary : '#666' },
                        localFilters.type === option.value && { color: '#fff' },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Categories */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
              <View style={styles.chipsRow}>
                {CATEGORIES.map(category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.chip,
                      { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                      localFilters.categories.includes(category) && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => toggleCategory(category)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: isDark ? colors.textSecondary : '#666' },
                        localFilters.categories.includes(category) && { color: '#fff' },
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Price Range (For Sale Items) */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Price Range (Sale)</Text>
              <View style={styles.rangeInputs}>
                <View style={[styles.inputWrapper, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}>
                  <Text style={[styles.inputPrefix, { color: colors.textSecondary }]}>₹</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Min"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={localFilters.priceRange.min}
                    onChangeText={(text) =>
                      setLocalFilters(prev => ({
                        ...prev,
                        priceRange: { ...prev.priceRange, min: text },
                      }))
                    }
                  />
                </View>
                <Text style={[styles.rangeSeparator, { color: colors.textSecondary }]}>-</Text>
                <View style={[styles.inputWrapper, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}>
                  <Text style={[styles.inputPrefix, { color: colors.textSecondary }]}>₹</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Max"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={localFilters.priceRange.max}
                    onChangeText={(text) =>
                      setLocalFilters(prev => ({
                        ...prev,
                        priceRange: { ...prev.priceRange, max: text },
                      }))
                    }
                  />
                </View>
              </View>
            </View>

            {/* Rental Price Range (For Rent Items) */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Rental Price Range (per day/week)</Text>
              <View style={styles.rangeInputs}>
                <View style={[styles.inputWrapper, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}>
                  <Text style={[styles.inputPrefix, { color: colors.textSecondary }]}>₹</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Min"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={localFilters.rentalPriceRange.min}
                    onChangeText={(text) =>
                      setLocalFilters(prev => ({
                        ...prev,
                        rentalPriceRange: { ...prev.rentalPriceRange, min: text },
                      }))
                    }
                  />
                </View>
                <Text style={[styles.rangeSeparator, { color: colors.textSecondary }]}>-</Text>
                <View style={[styles.inputWrapper, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}>
                  <Text style={[styles.inputPrefix, { color: colors.textSecondary }]}>₹</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Max"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={localFilters.rentalPriceRange.max}
                    onChangeText={(text) =>
                      setLocalFilters(prev => ({
                        ...prev,
                        rentalPriceRange: { ...prev.rentalPriceRange, max: text },
                      }))
                    }
                  />
                </View>
              </View>
            </View>

            {/* Condition */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Condition</Text>
              <View style={styles.chipsRow}>
                {CONDITIONS.map(condition => (
                  <TouchableOpacity
                    key={condition}
                    style={[
                      styles.chip,
                      { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                      localFilters.condition.includes(condition) && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => toggleCondition(condition)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: isDark ? colors.textSecondary : '#666' },
                        localFilters.condition.includes(condition) && { color: '#fff' },
                      ]}
                    >
                      {condition}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Negotiable */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Price Negotiable</Text>
              <View style={styles.chipsRow}>
                {[
                  { value: 'all', label: 'All' },
                  { value: 'yes', label: 'Yes' },
                  { value: 'no', label: 'No' },
                ].map(option => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.chip,
                      { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                      localFilters.negotiable === option.value && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => setLocalFilters(prev => ({ ...prev, negotiable: option.value as any }))}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: isDark ? colors.textSecondary : '#666' },
                        localFilters.negotiable === option.value && { color: '#fff' },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Location */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Location</Text>
              <View style={styles.chipsRow}>
                {LOCATIONS.map(location => (
                  <TouchableOpacity
                    key={location}
                    style={[
                      styles.chip,
                      { backgroundColor: isDark ? colors.neutral : '#f5f5f5' },
                      localFilters.location.includes(location) && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => toggleLocation(location)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: isDark ? colors.textSecondary : '#666' },
                        localFilters.location.includes(location) && { color: '#fff' },
                      ]}
                    >
                      {location}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.bottomSpacing} />
          </ScrollView>

          {/* Footer Actions */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.resetButton, { backgroundColor: isDark ? colors.neutral : '#f5f5f5' }]}
              onPress={handleReset}
            >
              <Text style={[styles.resetButtonText, { color: colors.text }]}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.applyButton, { backgroundColor: colors.tint }]}
              onPress={handleApply}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 28,
    fontWeight: '300',
  },
  scrollContent: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  rangeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputPrefix: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  rangeSeparator: {
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 20,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
