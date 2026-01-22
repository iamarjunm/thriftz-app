import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { auth } from '@/lib/firebase';
import { createUserProfile, sanityClient } from '@/lib/sanity';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ListingType = 'sell' | 'lend';

type UploadedAsset = {
  _id: string;
  url?: string;
};

function apiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== 'string') {
    console.warn('🔸 API URL not found in expoConfig.extra.apiUrl, falling back to https://mujthriftz.in/api');
    return 'https://mujthriftz.in/api';
  }
  const clean = url.replace(/\/$/, '');
  console.log('🔸 Resolved API base URL:', clean);
  return clean;
}

async function authHeader() {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

const CATEGORY_OPTIONS = [
  { label: 'Textbooks & Study Materials', value: 'textbooks' },
  { label: 'Lab Equipment', value: 'lab-equipment' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Furniture', value: 'furniture' },
  { label: 'Clothing', value: 'clothing' },
  { label: 'Accessories', value: 'accessories' },
  { label: 'Gaming', value: 'gaming' },
  { label: 'Vehicles', value: 'vehicles' },
  { label: 'Art & Collectibles', value: 'art-collectibles' },
  { label: 'Miscellaneous', value: 'other' },
] as const;

const CONDITION_OPTIONS = [
  { label: 'Brand New', value: 'new' },
  { label: 'Like New', value: 'like-new' },
  { label: 'Good', value: 'good' },
  { label: 'Fair', value: 'fair' },
  { label: 'Poor', value: 'poor' },
] as const;

export default function CreateListingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const footerHeight = 64;
  const footerBottomPad = Math.max(insets.bottom, 12);

  const [listingType, setListingType] = useState<ListingType>('sell');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORY_OPTIONS)[number]['value']>('textbooks');
  const [condition, setCondition] = useState<(typeof CONDITION_OPTIONS)[number]['value']>('good');

  const [price, setPrice] = useState('');
  const [rentalAmount, setRentalAmount] = useState('');
  const [rentalDuration, setRentalDuration] = useState<'hour' | 'day' | 'week' | 'month'>('day');
  const [deposit, setDeposit] = useState('');

  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(() => {
    const hasBasics = title.trim().length > 0 && description.trim().length > 0 && images.length > 0;
    if (!hasBasics) return false;

    if (listingType === 'sell') {
      return Number(price) >= 0 && String(price).trim().length > 0;
    }

    return Number(rentalAmount) >= 0 && String(rentalAmount).trim().length > 0;
  }, [description, images.length, listingType, price, rentalAmount, title]);

  const pickImages = useCallback(async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission required', 'Please allow photo access to add images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.85,
        allowsMultipleSelection: true,
        selectionLimit: 10,
      });

      if (result.canceled) return;

      const uris =
        result.assets
          ?.map((a: ImagePicker.ImagePickerAsset) => a.uri)
          .filter((u: string | null | undefined): u is string => typeof u === 'string' && u.length > 0) ?? [];
      if (!uris.length) return;

      setImages((prev) => {
        const next = [...prev, ...uris].slice(0, 10);
        return next;
      });
    } catch (e: any) {
      Alert.alert('Image picker failed', e?.message || 'Please try again');
    }
  }, []);

  const removeImage = useCallback((uri: string) => {
    setImages((prev) => prev.filter((u) => u !== uri));
  }, []);

  const uploadOne = useCallback(async (uri: string) => {
    const base = apiBaseUrl();
    console.log('🔸 Uploading image to:', base);
    if (!base) throw new Error('API URL not configured');

    const headers = await authHeader();
    console.log('🔸 Auth headers ready');

    const form = new FormData();
    form.append('image', {
      uri,
      name: `listing_${Date.now()}.jpg`,
      type: 'image/jpeg',
    } as any);

    const uploadUrl = `${base}/sanity/upload-image`;
    console.log('🔸 POSTing to:', uploadUrl);

    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        ...headers,
        // DO NOT set content-type; fetch will set correct multipart boundary
      } as any,
      body: form,
    });

    console.log('🔸 Upload response status:', res.status, res.statusText);
    const json = await res.json().catch(() => null);
    console.log('🔸 Upload response body:', json);

    if (!res.ok || !json?.success) {
      const errorMsg = json?.details || json?.error || 'Failed to upload image';
      console.error('🔸 Upload error details:', errorMsg);
      throw new Error(errorMsg);
    }

    console.log('🔸 Upload success, asset:', json.asset);
    return json.asset as UploadedAsset;
  }, []);

  const submit = useCallback(async () => {
    if (!canSubmit) {
      Alert.alert('Missing info', 'Please fill all required fields and add at least 1 image.');
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Not authenticated');

      // Ensure user profile exists
      await createUserProfile({
        uid: user.uid,
        fullName: user.displayName || 'User',
        email: user.email || '',
      });

      // Upload images
      const uploaded: UploadedAsset[] = [];
      for (const uri of images) {
        const asset = await uploadOne(uri);
        uploaded.push(asset);
      }

      const sanityImages = uploaded.map((a, idx) => ({
        _type: 'image',
        _key: `img_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 8)}`,
        asset: { _type: 'reference', _ref: a._id },
      }));

      // Get seller profile reference
      const seller = await sanityClient.fetch(
        `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
        { uid: user.uid }
      );
      if (!seller?._id) throw new Error('Seller profile not found');

      const slug = String(title)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 96);

      const doc = {
        _type: 'productListing',
        title: title.trim(),
        slug: { _type: 'slug', current: slug },
        description: description.trim(),
        category,
        condition,
        listingType,
        images: sanityImages,
        ...(listingType === 'sell' ? { price: Number(price || 0) } : {}),
        ...(listingType === 'lend'
          ? {
              rentalRate: {
                amount: Number(rentalAmount || 0),
                duration: rentalDuration,
                deposit: deposit.trim().length ? Number(deposit || 0) : undefined,
              },
            }
          : {}),
        seller: { _type: 'reference', _ref: seller._id },
        isAvailable: true,
        isBoosted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      console.log('🔹 Sanity document to create:', JSON.stringify(doc, null, 2));

      const result = await sanityClient.create(doc);
      console.log('🔹 Sanity create result:', result);

      Alert.alert('Success', 'Your listing is live on the marketplace.');
      router.back();
    } catch (e: any) {
      console.error('🔹 Create listing error:', e);
      Alert.alert('Create listing failed', e?.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  }, [canSubmit, category, condition, deposit, description, images, listingType, price, rentalAmount, rentalDuration, router, title, uploadOne]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.background }]} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Create listing</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.body}>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.content, { paddingBottom: footerHeight + footerBottomPad + 16 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
          <View style={[styles.segment, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
            {(['sell', 'lend'] as const).map((t) => {
              const active = listingType === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[styles.segmentBtn, active && { backgroundColor: colors.tint }]}
                  onPress={() => setListingType(t)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.segmentText, { color: active ? '#FFFFFF' : colors.textSecondary }]}>
                    {t === 'sell' ? 'For sale' : 'For rent'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Photos</Text>
            <View style={styles.imageGrid}>
              {images.map((uri) => (
                <View key={uri} style={[styles.imageWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Image source={{ uri }} style={styles.image} />
                  <TouchableOpacity style={[styles.imageRemove, { backgroundColor: colors.card }]} onPress={() => removeImage(uri)}>
                    <IconSymbol name="trash.fill" size={14} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 10 && (
                <TouchableOpacity
                  style={[styles.imageAdd, { borderColor: colors.border, backgroundColor: colors.card }]}
                  onPress={pickImages}
                  activeOpacity={0.85}
                >
                  <IconSymbol name="tag.fill" size={18} color={colors.textSecondary} />
                  <Text style={[styles.imageAddText, { color: colors.textSecondary }]}>Add</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.titleRow}>
              <Text style={[styles.label, { color: colors.text }]}>Title</Text>
              <Text style={[styles.charCount, { color: colors.textSecondary }]}>{title.length}/30</Text>
            </View>
            <TextInput
              value={title}
              onChangeText={(text) => setTitle(text.slice(0, 30))}
              placeholder="e.g. Engineering Math Book"
              placeholderTextColor={colors.textSecondary}
              maxLength={30}
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.text }]}
            />
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>30 characters allowed</Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe condition, usage, and any defects"
              placeholderTextColor={colors.textSecondary}
              multiline
              style={[styles.textarea, { borderColor: colors.border, backgroundColor: colors.card, color: colors.text }]}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {CATEGORY_OPTIONS.map((c) => {
                const active = category === c.value;
                return (
                  <TouchableOpacity
                    key={c.value}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? `${colors.tint}18` : colors.card,
                        borderColor: active ? `${colors.tint}66` : colors.border,
                      },
                    ]}
                    onPress={() => setCategory(c.value)}
                    activeOpacity={0.85}
                  >
                    <Text style={{ color: active ? colors.tint : colors.textSecondary, fontWeight: '700', fontSize: 12 }}>
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Condition</Text>
            <View style={styles.rowWrap}>
              {CONDITION_OPTIONS.map((c) => {
                const active = condition === c.value;
                return (
                  <TouchableOpacity
                    key={c.value}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: active ? `${colors.tint}18` : colors.card,
                        borderColor: active ? `${colors.tint}66` : colors.border,
                      },
                    ]}
                    onPress={() => setCondition(c.value)}
                    activeOpacity={0.85}
                  >
                    <Text style={{ color: active ? colors.tint : colors.textSecondary, fontWeight: '800', fontSize: 12 }}>
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {listingType === 'sell' ? (
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>Price (₹)</Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="e.g. 499"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.text }]}
              />
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>Rental rate</Text>
              <View style={styles.row}>
                <TextInput
                  value={rentalAmount}
                  onChangeText={setRentalAmount}
                  placeholder="₹ amount"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  style={[styles.input, styles.flex1, { borderColor: colors.border, backgroundColor: colors.card, color: colors.text }]}
                />
                <View style={[styles.durationWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  {(['hour', 'day', 'week', 'month'] as const).map((d) => {
                    const active = rentalDuration === d;
                    return (
                      <TouchableOpacity key={d} onPress={() => setRentalDuration(d)} style={styles.durationBtn}>
                        <Text style={{ color: active ? colors.tint : colors.textSecondary, fontWeight: '800', fontSize: 12 }}>
                          /{d}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <Text style={[styles.label, { color: colors.text, marginTop: 12 }]}>Deposit (optional)</Text>
              <TextInput
                value={deposit}
                onChangeText={setDeposit}
                placeholder="e.g. 1000"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.text }]}
              />
            </View>
          )}

          <View style={{ height: 40 }} />
          </ScrollView>

          <View
            style={[
              styles.submitBar,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
                height: footerHeight + footerBottomPad,
                paddingBottom: footerBottomPad,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.submitBtn,
                {
                  backgroundColor: canSubmit && !loading ? colors.tint : `${colors.text}22`,
                  borderColor: canSubmit && !loading ? `${colors.tint}55` : `${colors.text}30`,
                },
              ]}
              onPress={submit}
              disabled={!canSubmit || loading}
              activeOpacity={0.85}
            >
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>Publish listing</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  body: { flex: 1, position: 'relative' },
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
  headerTitle: { fontSize: 16, fontWeight: '800', flex: 1, textAlign: 'center' },
  headerPlaceholder: { width: 40 },
  content: { padding: 16 },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
    gap: 6,
  },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  segmentText: { fontSize: 12, fontWeight: '800' },
  section: { marginTop: 16 },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  charCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  label: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  imageWrap: {
    width: 90,
    height: 90,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  imageRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageAdd: {
    width: 90,
    height: 90,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  imageAddText: { fontSize: 12, fontWeight: '800' },
  chipsRow: { gap: 8, paddingRight: 16 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flex1: { flex: 1 },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  durationWrap: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 6,
    flexDirection: 'row',
    gap: 8,
  },
  durationBtn: { paddingHorizontal: 4, paddingVertical: 4 },
  submitBtn: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  submitBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    zIndex: 1000,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -6 },
  },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', letterSpacing: 0.4 },
});
