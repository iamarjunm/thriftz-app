import { ProductCard } from "@/components/mini-stores/ProductCard";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useMiniStoreProducts } from "@/hooks/useMiniStoreProducts";
import { useMiniStoreBySlug } from "@/hooks/useMiniStores";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORY_MAP: Record<string, string> = {
    "clothing-fashion": "Fashion & Apparel",
    electronics: "Electronics",
    books: "Books & Stationery",
    accessories: "Accessories",
    "home-garden": "Home & Garden",
    "sports-outdoors": "Sports Equipment",
    "beauty-health": "Beauty & Health",
    flowers: "Flowers",
    other: "Other",
};

export default function StoreCategoryScreen() {
    const router = useRouter();
    const { slug, category } = useLocalSearchParams();
    const { colors, isDark } = useTheme();

    const {
        store,
        loading: storeLoading,
    } = useMiniStoreBySlug(slug as string);
    const { products: allProducts, loading: productsLoading } =
        useMiniStoreProducts();

    const filteredProducts = useMemo(() => {
        if (!store || !allProducts.length) return [];
        return allProducts.filter((product) => {
            const isFromStore = product.store?._id === store._id;
            const isInCategory = category === 'other'
                ? (!product.category || product.category === 'other' || !CATEGORY_MAP[product.category])
                : product.category === category;
            return isFromStore && isInCategory;
        });
    }, [allProducts, store, category]);

    const categoryName = category === 'other' ? 'Other Items' : (CATEGORY_MAP[category as string] || category);
    const loading = storeLoading || productsLoading;

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.tint} />
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <IconSymbol name="chevron.left" size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                        {categoryName}
                    </Text>
                    {store && (
                        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
                            from {store.name}
                        </Text>
                    )}
                </View>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={filteredProducts}
                numColumns={2}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                    <View style={styles.cardWrapper}>
                        <ProductCard
                            product={item}
                            onPress={() => router.push(`/product/mini/${item._id}`)}
                            cardWidth={cardWidth}
                        />
                    </View>
                )}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={styles.columnWrapper}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <IconSymbol name="bag.fill" size={64} color={colors.neutral} />
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>No products found</Text>
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                            There are no products in this category for this store.
                        </Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const { width } = Dimensions.get("window");
const horizontalPadding = 16;
const columnGap = 12;
const cardWidth = (width - (horizontalPadding * 2) - columnGap) / 2;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitleContainer: {
        flex: 1,
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
    },
    headerSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    listContent: {
        padding: horizontalPadding,
        paddingBottom: 40,
        gap: 16,
    },
    columnWrapper: {
        justifyContent: "space-between",
    },
    cardWrapper: {
        width: cardWidth,
    },
    emptyState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 100,
        paddingHorizontal: 32,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: "600",
        marginTop: 16,
    },
    emptyText: {
        fontSize: 14,
        marginTop: 8,
        textAlign: "center",
    },
});
