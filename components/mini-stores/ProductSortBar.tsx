import { IconSymbol, type IconSymbolName } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SortByType } from "./types";

interface ProductSortBarProps {
  sortBy: SortByType;
  onSortByChange: (sortType: SortByType) => void;
}

export function ProductSortBar({
  sortBy,
  onSortByChange,
}: ProductSortBarProps) {
  const { colors } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const sortOptions: {
    key: SortByType;
    label: string;
    icon: IconSymbolName;
  }[] = [
    { key: "relevance", label: "Relevance", icon: "line.3.horizontal.decrease" },
    { key: "popular", label: "Popular", icon: "star.fill" },
    { key: "price-high", label: "Price: High to Low", icon: "chevron.down" },
    { key: "price-low", label: "Price: Low to High", icon: "chevron.up" },
  ];

  const currentSort = sortOptions.find((opt) => opt.key === sortBy);

  const handleSortSelect = (key: SortByType) => {
    onSortByChange(key);
    setDropdownOpen(false);
  };

  return (
    <>
      <View
        style={[
          styles.sortBar,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {/* Label + Dropdown Button */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Sort by
        </Text>
        <TouchableOpacity
          style={[
            styles.dropdownButton,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
          onPress={() => setDropdownOpen(true)}
          activeOpacity={0.8}
        >
          <View style={styles.dropdownContent}>
            <IconSymbol
              name={currentSort?.icon || "line.3.horizontal.decrease"}
              size={14}
              color={colors.tint}
            />
            <Text
              style={[
                styles.dropdownButtonText,
                { color: colors.text },
              ]}
              numberOfLines={1}
            >
              {currentSort?.label || "Sort"}
            </Text>
          </View>
          <IconSymbol
            name="chevron.down"
            size={12}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* Modal Dropdown Menu */}
      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setDropdownOpen(false)}
          activeOpacity={1}
        >
          <View
            style={[
              styles.dropdownMenu,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {sortOptions.map((opt, index) => (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.dropdownOption,
                  sortBy === opt.key && [
                    styles.dropdownOptionActive,
                    { backgroundColor: `${colors.tint}15` },
                  ],
                  index < sortOptions.length - 1 && {
                    borderBottomColor: colors.border,
                    borderBottomWidth: 1,
                  },
                ]}
                onPress={() => handleSortSelect(opt.key)}
              >
                <IconSymbol
                  name={opt.icon}
                  size={14}
                  color={
                    sortBy === opt.key ? colors.tint : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.dropdownOptionText,
                    { color: sortBy === opt.key ? colors.tint : colors.text },
                    sortBy === opt.key && { fontWeight: "700" },
                  ]}
                >
                  {opt.label}
                </Text>
                {sortBy === opt.key && (
                  <IconSymbol name="checkmark" size={14} color={colors.tint} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  sortBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minWidth: 150,
  },
  dropdownContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  dropdownButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-start",
    paddingTop: 100,
    paddingHorizontal: 16,
  },
  dropdownMenu: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    maxHeight: 300,
  },
  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownOptionActive: {
    borderBottomWidth: 0,
  },
  dropdownOptionText: {
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
  },
});
