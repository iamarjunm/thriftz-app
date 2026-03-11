import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import type { MiniStoreProduct } from "@/hooks/useMiniStoreProducts";
import { getProductSubCategory } from "@/lib/mini-store-utils";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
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
    const [dropdownStates, setDropdownStates] = useState<Record<string, boolean>>({});

    // Keep the same card width as 3-column grid
    const cardWidth = (width - 54) / 3;

    // Toggle dropdown for a specific category
    const toggleDropdown = (catId: string) => {
        setDropdownStates((prev) => ({ ...prev, [catId]: !prev[catId] }));
    };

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
                                    onPress={() => toggleDropdown(`${catId}-${sub.name}`)}
                                    style={styles.viewAllButton}
                                >
                                    <Text style={[styles.viewAllText, { color: colors.tint }]}>
                                        View All
                                    </Text>
                                    <IconSymbol 
                                        name={dropdownStates[`${catId}-${sub.name}`] ? "chevron.up" : "chevron.down"} 
                                        size={12} 
                                        color={colors.tint} 
                                    />
                                </TouchableOpacity>
                            </LinearGradient>

                            {/* Dropdown Grid - Show when dropdown is open */}
                            {dropdownStates[`${catId}-${sub.name}`] && (
                                <View style={[styles.dropdownContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                    <ScrollView
                                        showsVerticalScrollIndicator={true}
                                        nestedScrollEnabled={true}
                                        contentContainerStyle={styles.dropdownGrid}
                                    >
                                        {sub.products.map((product) => (
                                            <View
                                                key={product._id}
                                                style={[styles.dropdownCardWrapper, { width: cardWidth }]}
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
                            )}

                            {/* Horizontal sub-category scroll (show when dropdown is closed) */}
                            {!dropdownStates[`${catId}-${sub.name}`] && (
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
                            )}
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        paddingBottom: 8,
        backgroundColor: "transparent",
    },
    categorySection: {
        marginBottom: 16,
    },
    majorHeader: {
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 12,
    },
    majorTitle: {
        fontSize: 22,
        fontWeight: "900",
        letterSpacing: -0.8,
    },
    subSection: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        marginBottom: 14,
    },
    headerTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: "700",
        letterSpacing: -0.4,
    },
    countBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 14,
        minWidth: 24,
            justifyContent: "center",
        alignItems: "center",
    },
    countText: {
        fontSize: 12,
        fontWeight: "800",
    },
    viewAllButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 6,
        paddingVertical: 4,
    },
    viewAllText: {
        fontSize: 13,
        fontWeight: "700",
    },
    dropdownContainer: {
        marginTop: 8,
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        maxHeight: 400,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 8,
    },
    dropdownGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        paddingBottom: 16,
    },
    dropdownCardWrapper: {
        marginBottom: 12,
    },
    carousel: {
        paddingHorizontal: 16,
        gap: 10,
        paddingBottom: 4,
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
