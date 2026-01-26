import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import type { Category } from "@/hooks/useMiniStoreCategories";
import { LinearGradient } from "expo-linear-gradient";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  const { theme, colors } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => {
        const isSelected = selectedCategory === category.id;

        return (
          <TouchableOpacity
            key={category.id}
            onPress={() => onSelectCategory(category.id)}
            activeOpacity={0.7}
          >
            {isSelected ? (
              <LinearGradient
                colors={
                  theme === "dark"
                    ? [colors.tint, colors.accent]
                    : [colors.tint, colors.accent]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.categoryActive, { shadowColor: colors.tint }]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor:
                        theme === "dark"
                          ? "rgba(255, 255, 255, 0.15)"
                          : "rgba(255, 255, 255, 0.25)",
                    },
                  ]}
                >
                  <IconSymbol name={category.icon} size={20} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.categoryTextActive}>{category.name}</Text>
                  <Text style={styles.countTextActive}>
                    {category.count} items
                  </Text>
                </View>
              </LinearGradient>
            ) : (
              <View
                style={[
                  styles.category,
                  {
                    backgroundColor: "#FFFFFF",
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconContainerInactive,
                    {
                      backgroundColor:
                        theme === "dark" ? colors.neutral : "#FFFFFF",
                    },
                  ]}
                >
                  <IconSymbol
                    name={category.icon}
                    size={20}
                    color={colors.tint}
                  />
                </View>
                <View>
                  <Text style={[styles.categoryText, { color: colors.text }]}>
                    {category.name}
                  </Text>
                  <Text
                    style={[styles.countText, { color: colors.textSecondary }]}
                  >
                    {category.count} items
                  </Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  category: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    minWidth: 120,
  },
  categoryActive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    minWidth: 120,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainerInactive: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "700",
  },
  categoryTextActive: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  countText: {
    fontSize: 11,
    marginTop: 2,
  },
  countTextActive: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 2,
  },
});
