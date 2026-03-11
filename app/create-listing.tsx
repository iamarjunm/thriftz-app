import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { auth } from "@/lib/firebase";
import { createUserProfile, sanityClient, sanityCreate } from "@/lib/sanity";
import Constants from "expo-constants";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

type ListingType = "sell" | "lend";

type UploadedAsset = {
  _id: string;
  url?: string;
};

const CATEGORY_OPTIONS = [
  { label: "Textbooks & Study Materials", value: "textbooks" },
  { label: "Lab Equipment", value: "lab-equipment" },
  { label: "Electronics", value: "electronics" },
  { label: "Furniture", value: "furniture" },
  { label: "Clothing", value: "clothing" },
  { label: "Accessories", value: "accessories" },
  { label: "Gaming", value: "gaming" },
  { label: "Vehicles", value: "vehicles" },
  { label: "Art & Collectibles", value: "art-collectibles" },
  { label: "Miscellaneous", value: "other" },
] as const;

const CONDITION_OPTIONS = [
  { label: "Brand New", value: "new" },
  { label: "Like New", value: "like-new" },
  { label: "Good", value: "good" },
  { label: "Fair", value: "fair" },
  { label: "Poor", value: "poor" },
] as const;

export default function CreateListingScreen() {
  const { user, loading: authLoading } = useAuth();
  const { alert: showAlert } = useCustomAlert();
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const footerHeight = 64;
  const footerBottomPad = Math.max(insets.bottom, 12);
  const isGuestMode = !authLoading && (!user || user.isAnonymous);

  const [listingType, setListingType] = useState<ListingType>("sell");
  const [title, setTitle] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] =
    useState<(typeof CATEGORY_OPTIONS)[number]["value"]>("textbooks");
  const [condition, setCondition] =
    useState<(typeof CONDITION_OPTIONS)[number]["value"]>("good");

  const [price, setPrice] = useState("");
  const [rentalAmount, setRentalAmount] = useState("");
  const [rentalDuration, setRentalDuration] = useState<
    "hour" | "day" | "week" | "month"
  >("day");
  const [deposit, setDeposit] = useState("");

  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (isGuestMode) {
      router.replace("/(auth)/login");
    }
  }, [isGuestMode, router]);

  if (isGuestMode) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const addKeyword = useCallback(() => {
    const trimmed = currentKeyword.trim().toLowerCase();
    if (trimmed && keywords.length < 6 && !keywords.includes(trimmed)) {
      setKeywords([...keywords, trimmed]);
      setCurrentKeyword("");
    }
  }, [currentKeyword, keywords]);

  const removeKeyword = useCallback(
    (index: number) => {
      setKeywords(keywords.filter((_, i) => i !== index));
    },
    [keywords],
  );

  const canSubmit = useMemo(() => {
    const hasBasics =
      title.trim().length > 0 &&
      description.trim().length > 0 &&
      images.length > 0;
    if (!hasBasics) return false;

    if (listingType === "sell") {
      return Number(price) >= 0 && String(price).trim().length > 0;
    }

    return Number(rentalAmount) >= 0 && String(rentalAmount).trim().length > 0;
  }, [description, images.length, listingType, price, rentalAmount, title]);
  const compressImage = async (uri: string): Promise<string> => {
    try {
      console.log("🔸 Compressing image...");
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }], // Resize to max 1200px width (maintaining aspect ratio)
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      console.log("🔸 Compression complete:", result.uri);
      return result.uri;
    } catch (error) {
      console.error("🔸 Image processing failed:", error);
      return uri;
    }
  };

  const pickImages = useCallback(async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showAlert(
          "Permission required",
          "Please allow photo access to add images.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
        allowsMultipleSelection: true,
        selectionLimit: 10,
      });

      if (result.canceled) return;

      const assets = result.assets || [];
      if (!assets.length) return;

      // Process and compress images
      const processedUris: string[] = [];

      for (const asset of assets) {
        if (!asset.uri) continue;

        try {
          // Compress the image
          const compressedUri = await compressImage(asset.uri);
          processedUris.push(compressedUri);
        } catch (error) {
          console.error("🔸 Failed to process image:", error);
          showAlert(
            "Image Processing Error",
            `Failed to process image: ${asset.fileName || "Unknown file"}. The image might be corrupted or in an unsupported format.`,
          );
        }
      }

      if (processedUris.length > 0) {
        setImages((prev) => {
          const next = [...prev, ...processedUris].slice(0, 10);
          return next;
        });

        showAlert(
          "Images Added",
          `Successfully added ${processedUris.length} image${processedUris.length > 1 ? "s" : ""}`,
          processedUris.length < assets.length
            ? [{ text: "OK", style: "default" }]
            : undefined,
        );
      }
    } catch (e: any) {
      console.error("🔸 Image picker error:", e);
      showAlert(
        "Image Picker Error",
        e?.message || "Failed to open image picker. Please try again.",
      );
    }
  }, []);

  const removeImage = useCallback((uri: string) => {
    setImages((prev) => prev.filter((u) => u !== uri));
  }, []);

  const uploadOne = useCallback(
    async (uri: string, retryCount = 0): Promise<UploadedAsset> => {
      console.log("🔸 Uploading image to Sanity...");

      try {
        // Get file info
        const fileName = `listing_${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
        console.log("🔸 File name:", fileName);

        // Fetch file as blob
        const response = await fetch(uri);
        if (!response.ok) {
          throw new Error("Failed to fetch image file");
        }

        const blob = await response.blob();
        console.log("🔸 Blob size:", blob.size, "bytes");

        // Upload via backend
        const baseUrl = (Constants.expoConfig?.extra?.apiUrl as string | undefined) || "";
        const apiUrl = baseUrl.replace(/\/$/, "");

        const formData = new FormData();
        // @ts-ignore
        formData.append("image", {
          uri: uri,
          type: "image/jpeg",
          name: fileName,
        });

        const uploadRes = await fetch(`${apiUrl}/sanity/upload-image`, {
          method: "POST",
          body: formData,
          headers: {
            "Accept": "application/json",
          },
        });

        const responseText = await uploadRes.text();
        let uploadJson;
        try {
          uploadJson = JSON.parse(responseText);
        } catch (e) {
          console.error("🔸 Failed to parse upload response:", responseText.substring(0, 100));
          throw new Error(`Server returned non-JSON response (${uploadRes.status}). Please check server logs.`);
        }

        if (!uploadRes.ok) throw new Error(uploadJson.error || `Upload failed (${uploadRes.status})`);

        console.log("🔸 Upload success, asset ID:", uploadJson.asset._id);
        return { _id: uploadJson.asset._id, url: uploadJson.asset.url };
      } catch (error: any) {
        console.error("🔸 Upload error:", error);

        // Retry for network errors
        if (
          retryCount < 2 &&
          (error.name === "AbortError" ||
            error.message.includes("network") ||
            error.message.includes("fetch"))
        ) {
          console.log(`🔸 Retrying upload (${retryCount + 1}/3)...`);
          await new Promise((resolve) =>
            setTimeout(resolve, 1000 * (retryCount + 1)),
          );
          return uploadOne(uri, retryCount + 1);
        }

        throw error;
      }
    },
    [],
  );

  const submit = useCallback(async () => {
    // Validation checks with specific error messages
    if (!title.trim()) {
      showAlert("Missing Title", "Please add a title for your listing.");
      return;
    }

    if (title.trim().length < 5) {
      showAlert(
        "Title Too Short",
        "Title must be at least 5 characters long.",
      );
      return;
    }

    if (!description.trim()) {
      showAlert(
        "Missing Description",
        "Please add a description for your listing.",
      );
      return;
    }

    if (description.trim().length < 20) {
      showAlert(
        "Description Too Short",
        "Description must be at least 20 characters long.",
      );
      return;
    }

    if (images.length === 0) {
      showAlert("No Images", "Please add at least 1 image to your listing.");
      return;
    }

    if (listingType === "sell" && (!price || Number(price) <= 0)) {
      showAlert(
        "Invalid Price",
        "Please enter a valid price greater than 0.",
      );
      return;
    }

    if (
      listingType === "lend" &&
      (!rentalAmount || Number(rentalAmount) <= 0)
    ) {
      showAlert(
        "Invalid Rental Rate",
        "Please enter a valid rental rate greater than 0.",
      );
      return;
    }

    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not authenticated");

      console.log("🔸 Creating user profile if needed...");
      // Ensure user profile exists
      await createUserProfile({
        uid: user.uid,
        fullName: user.displayName || "User",
        email: user.email || "",
      });

      console.log("🔸 Uploading images...");
      // Upload images with progress feedback
      const uploaded: UploadedAsset[] = [];
      let uploadErrors: string[] = [];

      for (let i = 0; i < images.length; i++) {
        try {
          console.log(`🔸 Uploading image ${i + 1}/${images.length}...`);
          const asset = await uploadOne(images[i]);
          uploaded.push(asset);
          console.log(`🔸 Successfully uploaded image ${i + 1}`);
        } catch (error: any) {
          console.error(`🔸 Failed to upload image ${i + 1}:`, error);
          uploadErrors.push(`Image ${i + 1}: ${error.message}`);
        }
      }

      if (uploaded.length === 0) {
        throw new Error(
          "Failed to upload any images. Please check your internet connection and try again.",
        );
      }

      if (uploadErrors.length > 0) {
        console.warn("🔸 Some images failed to upload:", uploadErrors);
        showAlert(
          "Partial Upload Success",
          `Successfully uploaded ${uploaded.length} of ${images.length} images. ${uploadErrors.length > 0 ? "Some images failed: " + uploadErrors.join(", ") : ""}`,
          [{ text: "Continue", style: "default" }],
        );
      }

      const sanityImages = uploaded.map((a, idx) => ({
        _type: "image",
        _key: `img_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 8)}`,
        asset: { _type: "reference", _ref: a._id },
      }));

      // Get seller profile reference
      const seller = await sanityClient.fetch(
        `*[_type == "userProfile" && uid == $uid][0]{ _id }`,
        { uid: user.uid },
      );
      if (!seller?._id) throw new Error("Seller profile not found");

      const slug = String(title)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 96);

      const doc = {
        _type: "productListing",
        title: title.trim(),
        slug: { _type: "slug", current: slug },
        description: description.trim(),
        category,
        condition,
        listingType,
        images: sanityImages,
        tags: keywords,
        approvalStatus: "pending",
        ...(listingType === "sell" ? { price: Number(price || 0) } : {}),
        ...(listingType === "lend"
          ? {
            rentalRate: {
              amount: Number(rentalAmount || 0),
              duration: rentalDuration,
              deposit: deposit.trim().length
                ? Number(deposit || 0)
                : undefined,
            },
          }
          : {}),
        seller: { _type: "reference", _ref: seller._id },
        isAvailable: true,
        isBoosted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      console.log("🔸 Creating Sanity document via backend...");
      const result = await sanityCreate("productListing", doc);
      console.log("🔸 Sanity create result:", result);

      showAlert(
        "Listing under Review",
        "Listing under Review and should be approved soon",
        [
          { text: "OK", onPress: () => router.back() },
          {
            text: "Create Another",
            onPress: () => {
              // Reset form for another listing
              setTitle("");
              setDescription("");
              setKeywords([]);
              setCurrentKeyword("");
              setImages([]);
              setPrice("");
              setRentalAmount("");
              setDeposit("");
            },
          },
        ],
      );
      router.back();
    } catch (e: any) {
      console.error("🔹 Create listing error:", e);
      showAlert("Create listing failed", e?.message || "Please try again");
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
    }
  }, [
    canSubmit,
    category,
    condition,
    deposit,
    description,
    images,
    listingType,
    price,
    rentalAmount,
    rentalDuration,
    router,
    title,
    uploadOne,
  ]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Create listing
        </Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.body}>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              styles.content,
              { paddingBottom: footerHeight + footerBottomPad + 16 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                styles.segment,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {(["sell", "lend"] as const).map((t) => {
                const active = listingType === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.segmentBtn,
                      active && { backgroundColor: colors.tint },
                    ]}
                    onPress={() => setListingType(t)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        { color: active ? "#FFFFFF" : colors.textSecondary },
                      ]}
                    >
                      {t === "sell" ? "For sale" : "For rent"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>Photos</Text>
              <View style={styles.imageGrid}>
                {images.map((uri) => (
                  <View
                    key={uri}
                    style={[
                      styles.imageWrap,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.card,
                      },
                    ]}
                  >
                    <Image source={{ uri }} style={styles.image} />
                    <TouchableOpacity
                      style={[
                        styles.imageRemove,
                        { backgroundColor: colors.card },
                      ]}
                      onPress={() => removeImage(uri)}
                    >
                      <IconSymbol
                        name="trash.fill"
                        size={14}
                        color={colors.danger}
                      />
                    </TouchableOpacity>
                  </View>
                ))}
                {images.length < 10 && (
                  <TouchableOpacity
                    style={[
                      styles.imageAdd,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.card,
                      },
                    ]}
                    onPress={pickImages}
                    activeOpacity={0.85}
                  >
                    <IconSymbol
                      name="tag.fill"
                      size={18}
                      color={colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.imageAddText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Add
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.titleRow}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Title
                </Text>
                <Text
                  style={[styles.charCount, { color: colors.textSecondary }]}
                >
                  {title.length}/30
                </Text>
              </View>
              <TextInput
                value={title}
                onChangeText={(text) => setTitle(text.slice(0, 30))}
                placeholder="e.g. Engineering Math Book"
                placeholderTextColor={colors.textSecondary}
                maxLength={30}
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    color: colors.text,
                  },
                ]}
              />
              <Text
                style={[styles.helperText, { color: colors.textSecondary }]}
              >
                30 characters allowed
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Keywords
              </Text>
              <Text
                style={[styles.helperText, { color: colors.textSecondary }]}
              >
                Add up to 6 keywords to help buyers find your item
              </Text>

              {/* Keyword input */}
              <View style={styles.keywordInputRow}>
                <TextInput
                  value={currentKeyword}
                  onChangeText={setCurrentKeyword}
                  placeholder="Enter keyword"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={20}
                  style={[
                    styles.keywordInput,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      color: colors.text,
                      flex: 1,
                    },
                  ]}
                  onSubmitEditing={addKeyword}
                />
                <TouchableOpacity
                  style={[
                    styles.addKeywordBtn,
                    {
                      backgroundColor:
                        currentKeyword.trim() && keywords.length < 6
                          ? colors.tint
                          : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={addKeyword}
                  disabled={!currentKeyword.trim() || keywords.length >= 6}
                  activeOpacity={0.8}
                >
                  <IconSymbol
                    name="tag.fill"
                    size={16}
                    color={
                      currentKeyword.trim() && keywords.length < 6
                        ? "#FFFFFF"
                        : colors.textSecondary
                    }
                  />
                </TouchableOpacity>
              </View>

              {/* Keywords display */}
              {keywords.length > 0 && (
                <View style={styles.keywordsContainer}>
                  {keywords.map((keyword, index) => (
                    <View
                      key={index}
                      style={[
                        styles.keywordChip,
                        {
                          backgroundColor: `${colors.tint}15`,
                          borderColor: `${colors.tint}40`,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.keywordText, { color: colors.tint }]}
                      >
                        {keyword}
                      </Text>
                      <TouchableOpacity
                        style={styles.removeKeywordBtn}
                        onPress={() => removeKeyword(index)}
                        activeOpacity={0.7}
                      >
                        <IconSymbol
                          name="info.circle.fill"
                          size={12}
                          color={colors.tint}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              <Text
                style={[styles.helperText, { color: colors.textSecondary }]}
              >
                {keywords.length}/6 keywords used
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe condition, usage, and any defects"
                placeholderTextColor={colors.textSecondary}
                multiline
                style={[
                  styles.textarea,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    color: colors.text,
                  },
                ]}
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Category
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {CATEGORY_OPTIONS.map((c) => {
                  const active = category === c.value;
                  return (
                    <TouchableOpacity
                      key={c.value}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active
                            ? `${colors.tint}18`
                            : colors.card,
                          borderColor: active
                            ? `${colors.tint}66`
                            : colors.border,
                        },
                      ]}
                      onPress={() => setCategory(c.value)}
                      activeOpacity={0.85}
                    >
                      <Text
                        style={{
                          color: active ? colors.tint : colors.textSecondary,
                          fontWeight: "700",
                          fontSize: 12,
                        }}
                      >
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Condition
              </Text>
              <View style={styles.rowWrap}>
                {CONDITION_OPTIONS.map((c) => {
                  const active = condition === c.value;
                  return (
                    <TouchableOpacity
                      key={c.value}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active
                            ? `${colors.tint}18`
                            : colors.card,
                          borderColor: active
                            ? `${colors.tint}66`
                            : colors.border,
                        },
                      ]}
                      onPress={() => setCondition(c.value)}
                      activeOpacity={0.85}
                    >
                      <Text
                        style={{
                          color: active ? colors.tint : colors.textSecondary,
                          fontWeight: "800",
                          fontSize: 12,
                        }}
                      >
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {listingType === "sell" ? (
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Price (₹)
                </Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  placeholder="e.g. 499"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      color: colors.text,
                    },
                  ]}
                />
              </View>
            ) : (
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Rental rate
                </Text>
                <View style={styles.row}>
                  <TextInput
                    value={rentalAmount}
                    onChangeText={setRentalAmount}
                    placeholder="₹ amount"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    style={[
                      styles.input,
                      styles.flex1,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.card,
                        color: colors.text,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.durationWrap,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.card,
                      },
                    ]}
                  >
                    {(["hour", "day", "week", "month"] as const).map((d) => {
                      const active = rentalDuration === d;
                      return (
                        <TouchableOpacity
                          key={d}
                          onPress={() => setRentalDuration(d)}
                          style={styles.durationBtn}
                        >
                          <Text
                            style={{
                              color: active
                                ? colors.tint
                                : colors.textSecondary,
                              fontWeight: "800",
                              fontSize: 12,
                            }}
                          >
                            /{d}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <Text
                  style={[styles.label, { color: colors.text, marginTop: 12 }]}
                >
                  Deposit (optional)
                </Text>
                <TextInput
                  value={deposit}
                  onChangeText={setDeposit}
                  placeholder="e.g. 1000"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      color: colors.text,
                    },
                  ]}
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
                  backgroundColor:
                    canSubmit && !loading ? colors.tint : `${colors.text}22`,
                  borderColor:
                    canSubmit && !loading
                      ? `${colors.tint}55`
                      : `${colors.text}30`,
                },
              ]}
              onPress={submit}
              disabled={!canSubmit || loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Publish listing</Text>
              )}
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
  body: { flex: 1, position: "relative" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "800",
    flex: 1,
    textAlign: "center",
  },
  headerPlaceholder: { width: 40 },
  content: { padding: 16 },
  segment: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
    gap: 6,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  segmentText: { fontSize: 12, fontWeight: "800" },
  section: { marginTop: 16 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  charCount: {
    fontSize: 12,
    fontWeight: "600",
  },
  helperText: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: "italic",
  },
  label: { fontSize: 13, fontWeight: "800", marginBottom: 8 },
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
    textAlignVertical: "top",
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  imageWrap: {
    width: 90,
    height: 90,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  imageRemove: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  imageAdd: {
    width: 90,
    height: 90,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  imageAddText: { fontSize: 12, fontWeight: "800" },
  chipsRow: { gap: 8, paddingRight: 16 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  row: { flexDirection: "row", gap: 10, alignItems: "center" },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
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
    flexDirection: "row",
    gap: 8,
  },
  durationBtn: { paddingHorizontal: 4, paddingVertical: 4 },
  submitBtn: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  submitBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    zIndex: 1000,
    elevation: 20,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -6 },
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  // Keywords section styles
  keywordInputRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginTop: 8,
  },
  keywordInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  addKeywordBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  keywordsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  keywordChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  keywordText: {
    fontSize: 12,
    fontWeight: "600",
  },
  removeKeywordBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});
