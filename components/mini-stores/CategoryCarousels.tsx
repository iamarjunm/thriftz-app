import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import type { MiniStoreProduct } from "@/hooks/useMiniStoreProducts";
import { getProductSubCategory } from "@/lib/mini-store-utils";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import { ProductCard } from "./ProductCard";

interface CategoryCarouselsProps {
    products: MiniStoreProduct[];
    selectedCategory: string;
    onProductPress?: (product: MiniStoreProduct) => void;
}

// Category display config (matches useMiniStoreCategories)
const CATEGORY_CONFIG: Record<string, { name: string }> = {
    "clothing-fashion": { name: "Fashion" },
    electronics: { name: "Electronics" },
    books: { name: "Books" },
    accessories: { name: "Accessories" },
    "home-garden": { name: "Home & Garden" },
    "sports-outdoors": { name: "Sports" },
    "beauty-health": { name: "Beauty & Health" },
    flowers: { name: "Flowers" },
    other: { name: "Other" },
};

export function CategoryCarousels({
    products,
    selectedCategory,
    onProductPress,
}: CategoryCarouselsProps) {
    const { colors, isDark } = useTheme();
    const router = useRouter();
    const { width } = useWindowDimensions();
    // Keep the same card width as the 3-column grid
    const cardWidth = (width - 54) / 3;

    // Group products by category and then by sub-category
    const hierarchicalGroups = useMemo(() => {
        const groups: Record<string, Record<string, MiniStoreProduct[]>> = {};

        products.forEach((p) => {
            const cat = p.category || "other";
            const subCat = getProductSubCategory(p);

            if (!groups[cat]) {
                groups[cat] = {};
            }
            if (!groups[cat][subCat]) {
                groups[cat][subCat] = [];
            }
            groups[cat][subCat].push(p);
        });

        // Convert to array and sort
        return Object.entries(groups)
            .map(([catId, subGroups]) => ({
                catId,
                config: CATEGORY_CONFIG[catId] || { name: catId },
                subCategories: Object.entries(subGroups)
                    .map(([subCatName, prods]) => ({
                        name: subCatName,
                        products: prods,
                    }))
                    .sort((a, b) => b.products.length - a.products.length), // Sort sub-categories by product count
                totalCount: Object.values(subGroups).reduce((acc, curr) => acc + curr.length, 0),
            }))
            .sort((a, b) => b.totalCount - a.totalCount); // Sort major categories by total count
    }, [products]);

    // If a specific category is selected, only show that one
    const visibleGroups =
        selectedCategory === "all"
            ? hierarchicalGroups
            : hierarchicalGroups.filter((g) => g.catId === selectedCategory);

    const handleViewAll = (catId: string, subCatName: string) => {
        router.push({
            pathname: "/mini-store-search",
            params: {
                category: catId,
                q: subCatName === "Other" ? "" : subCatName,
            },
        } as any);
    };

    if (visibleGroups.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <IconSymbol name="bag.fill" size={40} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No products in this category yet
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.wrapper}>
            {visibleGroups.map(({ catId, config, subCategories }) => (
                <View key={catId} style={styles.categorySection}>
                    {/* Major Category Title (only if showing "All") */}
                    {selectedCategory === "all" && (
                        <View style={styles.majorHeader}>
                            <Text style={[styles.majorTitle, { color: colors.text }]}>
                                {config.name}
                            </Text>
                        </View>
                    )}

                    {subCategories.map((sub) => (
                        <View key={`${catId}-${sub.name}`} style={styles.subSection}>
                            {/* Sub-category Header with Gradient */}
                            <LinearGradient
                                colors={isDark ? ["#2A2A2A", "#1A1A1A"] : ["#F9F7FF", "#FFFFFF"]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={[
                                    styles.sectionHeader,
                                    { borderBottomColor: colors.border },
                                ]}
                            >
                                <View style={styles.headerTitleRow}>
                                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                                        {sub.name}
                                    </Text>
                                    <View
                                        style={[
                                            styles.countBadge,
                                            { backgroundColor: isDark ? colors.tint : `${colors.tint}18` },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.countText,
                                                { color: isDark ? "#FFFFFF" : colors.tint },
                                            ]}
                                        >
                                            {sub.products.length}
                                        </Text>
                                    </View>
                                </View>

                                <TouchableOpacity
                                    onPress={() => handleViewAll(catId, sub.name)}
                                    style={styles.viewAllButton}
                                >
                                    <Text style={[styles.viewAllText, { color: colors.tint }]}>
                                        View All
                                    </Text>
                                    <IconSymbol name="chevron.right" size={12} color={colors.tint} />
                                </TouchableOpacity>
                            </LinearGradient>

                            {/* Horizontal sub-category scroll */}
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.carousel}
                            >
                                {sub.products.map((product) => (
                                    <View
                                        key={product._id}
                                        style={[styles.cardWrapper, { width: cardWidth }]}
                                    >
                                        <ProductCard
                                            product={product}
                                            onPress={() => onProductPress?.(product)}
                                            cardWidth={cardWidth}
                                        />
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        paddingBottom: 24,
    },
    categorySection: {
        marginBottom: 8,
    },
    majorHeader: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
    },
    majorTitle: {
        fontSize: 20,
        fontWeight: "900",
        letterSpacing: -0.5,
        textTransform: "uppercase",
        opacity: 0.9,
    },
    subSection: {
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        marginBottom: 12,
    },
    headerTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "800",
        letterSpacing: -0.3,
    },
    countBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        minWidth: 24,
        alignItems: "center",
    },
    countText: {
        fontSize: 11,
        fontWeight: "900",
    },
    viewAllButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    viewAllText: {
        fontSize: 12,
        fontWeight: "700",
    },
    carousel: {
        paddingHorizontal: 16,
        gap: 9,
    },
    cardWrapper: {
        // width set dynamically to match 3-col card size
    },
    emptyContainer: {
        padding: 40,
        alignItems: "center",
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        textAlign: "center",
    },
});
