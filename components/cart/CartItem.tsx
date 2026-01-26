import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface CartItemType {
  id: string;
  title: string;
  price: number;
  quantity: number;
  condition: string;
  storeName: string;
  type: "sell" | "lend" | "miniStore" | string;
  rentPeriod?: string;
  image: string | null;
  selectedSize?: string | null;
}

interface CartItemProps {
  item: CartItemType;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
}

export function CartItem({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemProps) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.imageWrapper}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} />
        ) : (
          <View style={styles.image} />
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text
            style={[styles.title, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <TouchableOpacity
            onPress={() => onRemove(item.id)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            style={styles.deleteButton}
          >
            <IconSymbol name="trash.fill" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            {item.condition}
          </Text>
          <View style={styles.dot} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            {item.storeName}
          </Text>
        </View>

        <Text style={[styles.price, { color: colors.text }]}>
          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
          {item.type === "lend" && item.rentPeriod
            ? ` · ${item.rentPeriod}`
            : ""}
        </Text>

        <View style={[styles.footerRow, { borderTopColor: colors.border }]}>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              onPress={() => onDecrement(item.id)}
              disabled={item.quantity === 1}
              style={[
                styles.qtyButton,
                {
                  borderColor: colors.border,
                  backgroundColor: isDark ? colors.neutral : "#FFFFFF",
                },
                item.quantity === 1 && styles.disabledButton,
              ]}
            >
              <Text style={[styles.qtyButtonText, { color: colors.text }]}>
                -
              </Text>
            </TouchableOpacity>
            <Text style={[styles.quantityText, { color: colors.text }]}>
              {item.quantity}
            </Text>
            <TouchableOpacity
              onPress={() => onIncrement(item.id)}
              style={[
                styles.qtyButton,
                {
                  borderColor: colors.border,
                  backgroundColor: isDark ? colors.neutral : colors.tint,
                },
              ]}
            >
              <Text
                style={[
                  styles.qtyButtonText,
                  { color: isDark ? colors.text : "#FFFFFF" },
                ]}
              >
                +
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.unitPrice, { color: colors.textSecondary }]}>
            ₹{item.price.toLocaleString("en-IN")} each
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 14,
  },
  imageWrapper: {
    width: 92,
    height: 92,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  deleteButton: {
    padding: 4,
    borderRadius: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  metaText: {
    fontSize: 13,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D1D5DB",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 12,
  },
  footerRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  qtyButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyButtonText: {
    fontSize: 18,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.5,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "600",
  },
  unitPrice: {
    fontSize: 13,
    fontWeight: "500",
  },
});
