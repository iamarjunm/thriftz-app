import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { submitMiniStoreProductReview } from "@/hooks/useMiniStoreProductReviews";
import { useState } from "react";
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface AddProductReviewModalProps {
  visible: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  storeId: string;
  storeName: string;
  onSuccess?: () => void;
  onImmediateRefetch?: () => void;
}

const REVIEW_TAGS = [
  "Great Quality",
  "Fast Delivery",
  "Value for Money",
  "As Described",
  "Would Buy Again",
  "Good Packaging",
];

export function AddProductReviewModal({
  visible,
  onClose,
  productId,
  productName,
  storeId,
  storeName,
  onSuccess,
  onImmediateRefetch,
}: AddProductReviewModalProps) {
  const { alert } = useCustomAlert();
  const { colors, isDark } = useTheme();
  const { user } = useAuth();

  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    setRating(0);
    setTitle("");
    setComment("");
    setSelectedTags([]);
    onClose();
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async () => {
    if (!user) {
      alert("Sign in required", "Please sign in to submit a review.");
      return;
    }

    if (rating === 0) {
      alert(
        "Rating required",
        "Please select a rating before submitting.",
      );
      return;
    }

    if (comment.trim().length < 10) {
      alert("Comment too short", "Please write at least 10 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitMiniStoreProductReview(productId, storeId, {
        rating,
        title: title.trim(),
        comment: comment.trim(),
        reviewer: {
          name: user.displayName || user.email || "Anonymous",
          email: user.email || "",
          userId: user.uid,
          profileImage: user.photoURL || undefined,
        },
        tags: selectedTags,
      });

      if (result.success) {
        // Trigger immediate refetch to show the new review right away
        onImmediateRefetch?.();
        
        alert(
          "Review submitted!",
          "Thank you for your review. It has been published successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                handleClose();
                onSuccess?.();
              },
            },
          ],
        );
      } else {
        if (result.canReview === false) {
          alert(
            "Purchase Required",
            result.error || "You can only review products from stores you have purchased from.",
            [
              {
                text: "OK",
                onPress: () => {
                  handleClose();
                },
              },
            ],
          );
        } else {
          alert(
            "Error",
            result.error || "Failed to submit review. Please try again.",
          );
        }
      }
    } catch (error) {
      alert("Error", "Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={handleClose} disabled={isSubmitting}>
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Write a Review
          </Text>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={
              isSubmitting || rating === 0 || comment.trim().length < 10
            }
          >
            <Text
              style={[
                styles.submitText,
                {
                  color:
                    rating === 0 || comment.trim().length < 10
                      ? colors.textSecondary
                      : colors.tint,
                },
              ]}
            >
              Submit
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Product Info */}
          <View
            style={[
              styles.productInfo,
              { backgroundColor: isDark ? colors.neutral : "#FFFFFF" },
            ]}
          >
            <Text style={[styles.productName, { color: colors.text }]}>
              {productName}
            </Text>
            <Text style={[styles.storeName, { color: colors.textSecondary }]}>
              from {storeName}
            </Text>
          </View>

          {/* Rating */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Rating *
            </Text>
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  disabled={isSubmitting}
                >
                  <IconSymbol
                    name="star.fill"
                    size={40}
                    color={star <= rating ? "#F59E0B" : colors.border}
                  />
                </TouchableOpacity>
              ))}
            </View>
            {rating > 0 && (
              <Text
                style={[styles.ratingLabel, { color: colors.textSecondary }]}
              >
                {rating === 1 && "Poor"}
                {rating === 2 && "Fair"}
                {rating === 3 && "Good"}
                {rating === 4 && "Very Good"}
                {rating === 5 && "Excellent"}
              </Text>
            )}
          </View>

          {/* Title */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Title (Optional)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? colors.neutral : colors.card,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Sum up your review in one line"
              placeholderTextColor={colors.textSecondary}
              value={title}
              onChangeText={setTitle}
              maxLength={100}
              editable={!isSubmitting}
            />
          </View>

          {/* Comment */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Review *
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: isDark ? colors.neutral : colors.card,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Share your experience with this product..."
              placeholderTextColor={colors.textSecondary}
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={6}
              maxLength={500}
              textAlignVertical="top"
              editable={!isSubmitting}
            />
            <Text style={[styles.charCount, { color: colors.textSecondary }]}>
              {comment.length}/500 characters
            </Text>
          </View>

          {/* Tags */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Tags (Optional)
            </Text>
            <View style={styles.tagsGrid}>
              {REVIEW_TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: selectedTags.includes(tag)
                        ? `${colors.tint}15`
                        : isDark
                          ? colors.neutral
                          : "#FFFFFF",
                      borderColor: selectedTags.includes(tag)
                        ? colors.tint
                        : "transparent",
                    },
                  ]}
                  onPress={() => handleTagToggle(tag)}
                  disabled={isSubmitting}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      {
                        color: selectedTags.includes(tag)
                          ? colors.tint
                          : colors.text,
                      },
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Note */}
          <View
            style={[
              styles.note,
              { backgroundColor: isDark ? colors.neutral : "#FFFFFF" },
            ]}
          >
            <IconSymbol name="info.circle.fill" size={16} color={colors.tint} />
            <Text style={[styles.noteText, { color: colors.textSecondary }]}>
              Your review will be published immediately and visible to other users.
            </Text>
          </View>
        </ScrollView>

        {/* Submit Button (Alternative) */}
        {isSubmitting && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.tint} />
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  submitText: {
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    padding: 16,
  },
  productInfo: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  productName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  storeName: {
    fontSize: 13,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  ratingLabel: {
    fontSize: 14,
    marginTop: 8,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    textAlign: "right",
    marginTop: 6,
  },
  tagsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tagChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
});
