import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface CartSummaryProps {
  subtotal: number;
  serviceFee: number;
  delivery: number;
  total: number;
}

export function CartSummary({ subtotal, serviceFee, delivery, total }: CartSummaryProps) {
  const { colors } = useTheme();

  const Row = ({ label, value, highlight = false }: { label: string; value: number; highlight?: boolean }) => (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <Text
        style={[
          styles.value,
          { color: colors.text },
          highlight && { color: colors.tint },
        ]}
      >
        ₹{value.toLocaleString('en-IN')}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}> 
      <Text style={[styles.title, { color: colors.text }]}>Order Summary</Text>

      <View style={styles.divider} />

      <Row label="Subtotal" value={subtotal} />
      <Row label="Service Fee" value={serviceFee} />
      <Row label="Delivery" value={delivery} />

      <View style={[styles.divider, styles.totalDivider]} />

      <Row label="Total" value={total} highlight />
      <Text style={[styles.note, { color: colors.textSecondary }]}>Taxes calculated at checkout if applicable.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  totalDivider: {
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
  },
  note: {
    marginTop: 8,
    fontSize: 12,
    lineHeight: 18,
  },
});
