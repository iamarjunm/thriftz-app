import type { MiniStoreProduct } from "@/hooks/useMiniStoreProducts";

export interface SubCategoryConfig {
    [key: string]: {
        name: string;
        keywords: string[];
    }[];
}

export const SUB_CATEGORY_CONFIG: SubCategoryConfig = {
    "clothing-fashion": [
        { name: "Jerseys", keywords: ["jersey", "football", "kit", "tshirt", "t-shirt"] },
        { name: "Hoodies & Sweatshirts", keywords: ["hoodie", "sweatshirt", "hood", "fleece"] },
        { name: "Sneakers", keywords: ["sneaker", "shoe", "nike", "adidas", "puma", "jordans"] },
        { name: "Jackets", keywords: ["jacket", "coat", "denim", "bomber"] },
    ],
    "accessories": [
        { name: "Necklaces & Pendants", keywords: ["necklace", "pendant", "chain"] },
        { name: "Earrings", keywords: ["earring", "stud", "hoop"] },
        { name: "Keychains", keywords: ["keychain", "key chain", "keyring"] },
        { name: "Bags", keywords: ["bag", "backpack", "tote", "handbag", "purse"] },
        { name: "Bracelets", keywords: ["bracelet", "bangle", "wristband"] },
    ],
    "electronics": [
        { name: "Laptops", keywords: ["laptop", "macbook", "computer"] },
        { name: "Phones", keywords: ["phone", "iphone", "android", "mobile"] },
        { name: "Audio", keywords: ["headphone", "earphone", "pod", "speaker", "bluetooth"] },
        { name: "Accessories", keywords: ["charger", "cable", "powerbank", "case", "mouse"] },
    ],
    "books": [
        { name: "Textbooks", keywords: ["textbook", "semester", "engineering", "medical"] },
        { name: "Fiction", keywords: ["novel", "story", "thriller", "romance"] },
        { name: "Stationery", keywords: ["notebook", "pen", "pencil", "journal", "diary"] },
    ],
    "flowers": [
        { name: "Bouquets", keywords: ["bouquet", "bunch", "arrangement"] },
        { name: "Roses", keywords: ["rose", "valentine"] },
    ],
};

/**
 * Determines the sub-category of a product based on its title and description keywords
 */
export function getProductSubCategory(product: MiniStoreProduct): string {
    if (!product.category || !SUB_CATEGORY_CONFIG[product.category]) {
        return "Other";
    }

    const title = product.title.toLowerCase();
    const desc = (product.description || "").toLowerCase();
    const content = `${title} ${desc}`;

    const configs = SUB_CATEGORY_CONFIG[product.category];

    for (const config of configs) {
        if (config.keywords.some((keyword) => content.includes(keyword.toLowerCase()))) {
            return config.name;
        }
    }

    return "Other";
}
