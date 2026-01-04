import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { auth } from '@/lib/firebase';
import { sanityClient } from '@/lib/sanity';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ShippingAddress = {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  deliveryInstructions?: string;
};

async function getUid() {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  return String(user.uid);
}

async function ensureUserProfileDocId(uid: string) {
  const existing = await sanityClient.fetch<{ _id: string } | null>(
    `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
    { uid }
  );
  if (existing?._id) return existing._id;

  const created = await sanityClient.create({
    _type: 'userProfile',
    uid,
    fullName: 'User',
    email: '',
    phone: '',
    joinedDate: new Date().toISOString(),
    monthlyListingsUsed: 0,
    monthlyProductAdsUsed: 0,
    lastListingReset: new Date().toISOString(),
    extraListingsPurchased: 0,
    cartItems: [],
  });
  return created._id;
}

export default function AddAddressScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ShippingAddress>({
    customerName: '',
    customerPhone: '',
    shippingAddress: '',
    shippingCity: '',
    shippingState: '',
    shippingPincode: '',
    deliveryInstructions: '',
  });

  const footerPaddingBottom = Math.max(insets.bottom, 12);

  const loadExisting = useCallback(async () => {
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);
      const profile = await sanityClient.getDocument<any>(docId);
      const existing = profile?.defaultShipping || null;
      if (!existing) return;

      setForm({
        customerName: String(existing.customerName || ''),
        customerPhone: String(existing.customerPhone || ''),
        shippingAddress: String(existing.shippingAddress || ''),
        shippingCity: String(existing.shippingCity || ''),
        shippingState: String(existing.shippingState || ''),
        shippingPincode: String(existing.shippingPincode || ''),
        deliveryInstructions: String(existing.deliveryInstructions || ''),
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadExisting();
  }, [loadExisting]);

  const canSave = useMemo(() => {
    return (
      form.customerName.trim().length > 0 &&
      form.customerPhone.trim().length >= 10 &&
      form.shippingAddress.trim().length > 0 &&
      form.shippingCity.trim().length > 0 &&
      form.shippingState.trim().length > 0 &&
      form.shippingPincode.trim().length === 6
    );
  }, [form]);

  const save = useCallback(async () => {
    if (!canSave) {
      Alert.alert('Incomplete address', 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const uid = await getUid();
      const docId = await ensureUserProfileDocId(uid);

      await sanityClient
        .patch(docId)
        .set({
          defaultShipping: {
            customerName: form.customerName.trim(),
            customerPhone: form.customerPhone.trim(),
            shippingAddress: form.shippingAddress.trim(),
            shippingCity: form.shippingCity.trim(),
            shippingState: form.shippingState.trim(),
            shippingPincode: form.shippingPincode.trim(),
            deliveryInstructions: form.deliveryInstructions?.trim() || '',
          },
        })
        .commit();

      router.back();
    } catch (e: any) {
      Alert.alert('Failed to save', e?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }, [canSave, form, router]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}> 
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Delivery Address</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field
          label="Full Name"
          value={form.customerName}
          onChangeText={(v) => setForm((p) => ({ ...p, customerName: v }))}
          colors={colors}
        />
        <Field
          label="Phone"
          keyboardType="phone-pad"
          value={form.customerPhone}
          onChangeText={(v) => setForm((p) => ({ ...p, customerPhone: v }))}
          colors={colors}
        />
        <Field
          label="Address"
          multiline
          value={form.shippingAddress}
          onChangeText={(v) => setForm((p) => ({ ...p, shippingAddress: v }))}
          colors={colors}
        />
        <Field
          label="City"
          value={form.shippingCity}
          onChangeText={(v) => setForm((p) => ({ ...p, shippingCity: v }))}
          colors={colors}
        />
        <Field
          label="State"
          value={form.shippingState}
          onChangeText={(v) => setForm((p) => ({ ...p, shippingState: v }))}
          colors={colors}
        />
        <Field
          label="Pincode"
          keyboardType="number-pad"
          value={form.shippingPincode}
          onChangeText={(v) => setForm((p) => ({ ...p, shippingPincode: v.replace(/\D/g, '').slice(0, 6) }))}
          colors={colors}
        />
        <Field
          label="Delivery Instructions (optional)"
          multiline
          value={form.deliveryInstructions || ''}
          onChangeText={(v) => setForm((p) => ({ ...p, deliveryInstructions: v }))}
          colors={colors}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: footerPaddingBottom, borderTopColor: colors.border, backgroundColor: colors.card }]}> 
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.tint, opacity: canSave && !loading ? 1 : 0.6 }]}
          onPress={save}
          disabled={!canSave || loading}
        >
          <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save Address'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  colors,
  multiline,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  colors: any;
  multiline?: boolean;
  keyboardType?: any;
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            borderColor: colors.border,
            backgroundColor: colors.card,
            color: colors.text,
            height: multiline ? 96 : 48,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerPlaceholder: { width: 40 },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 14,
  },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  saveButton: {
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
