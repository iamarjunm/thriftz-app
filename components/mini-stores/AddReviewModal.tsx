import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { submitMiniStoreReview } from '@/hooks/useMiniStoreProductReviews';
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface AddReviewModalProps {
  visible: boolean;
  onClose: () => void;
  storeId: string;
  storeName: string;
}

const REVIEW_TAGS = [
  { label: "Great Service", value: "great-service" },
  { label: "Fast Delivery", value: "fast-delivery" },
  { label: "Quality Products", value: "quality-products" },
  { label: "Good Value", value: "good-value" },
  { label: "Friendly Staff", value: "friendly-staff" },
  { label: "Easy Communication", value: "easy-communication" },
  { label: "Reliable", value: "reliable" },
  { label: "Recommended", value: "recommended" },
];

export function AddReviewModal({
  visible,
  onClose,
  storeId,
  storeName,
}: AddReviewModalProps) {
  const { alert } = useCustomAlert();
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      alert("Login Required", "Please login to submit a review");
      return;
    }

    if (rating === 0) {
      alert("Rating Required", "Please select a rating");
      return;
    }

    if (!title.trim()) {
      alert("Title Required", "Please enter a review title");
      return;
    }

    if (!comment.trim()) {
      alert("Comment Required", "Please enter your review");
      return;
    }

    setSubmitting(true);

    const result = await submitMiniStoreReview(storeId, {
      reviewer: {
        name: user.displayName || user.email || "Anonymous",
        email: user.email || "",
        userId: user.uid,
      },
      rating,
      title: title.trim(),
      comment: comment.trim(),
      tags: selectedTags,
    });

    setSubmitting(false);

    if (result.success) {
      alert("Success", "Your review has been published successfully!");
      handleClose();
    } else {
      if (result.canReview === false) {
        alert(
          "Purchase Required",
          result.error || "You can only review stores you have purchased from.",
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
        alert("Error", "Failed to submit review. Please try again.");
      }
    }
  };

  const handleClose = () => {
    setRating(0);
    setTitle("");
    setComment("");
    setSelectedTags([]);
    onClose();
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View
            style={[styles.modalHeader, { borderBottomColor: colors.border }]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Write a Review
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <IconSymbol name="chevron.left" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.storeName, { color: colors.textSecondary }]}>
              {storeName}
            </Text>

            {/* Rating */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Rating *
              </Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <IconSymbol
                      name="star.fill"
                      size={36}
                      color={star <= rating ? "#F59E0B" : colors.border}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Title */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Title *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? colors.neutral : "#F9FAFB",
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Summarize your experience"
                placeholderTextColor={colors.textSecondary}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
            </View>

            {/* Comment */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Your Review *
              </Text>
              <TextInput
                style={[
                  styles.textArea,
                  {
                    backgroundColor: isDark ? colors.neutral : "#F9FAFB",
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Tell us about your experience with this store..."
                placeholderTextColor={colors.textSecondary}
                value={comment}
                onChangeText={setComment}
                maxLength={1000}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              <Text
                style={[styles.characterCount, { color: colors.textSecondary }]}
              >
                {comment.length}/1000
              </Text>
            </View>

            {/* Tags */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.text }]}>
                Tags (Optional)
              </Text>
              <View style={styles.tagsContainer}>
                {REVIEW_TAGS.map((tag) => (
                  <TouchableOpacity
                    key={tag.value}
                    onPress={() => toggleTag(tag.value)}
                    style={[
                      styles.tag,
                      {
                        backgroundColor: selectedTags.includes(tag.value)
                          ? colors.tint
                          : isDark
                            ? colors.neutral
                            : "#FFFFFF",
                        borderColor: selectedTags.includes(tag.value)
                          ? colors.tint
                          : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        {
                          color: selectedTags.includes(tag.value)
                            ? "#fff"
                            : colors.text,
                        },
                      ]}
                    >
                      {tag.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={handleClose}
              disabled={submitting}
            >
              <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: colors.tint }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text style={styles.submitButtonText}>
                {submitting ? "Submitting..." : "Submit Review"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    padding: 20,
  },
  storeName: {
    fontSize: 16,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
  },
  characterCount: {
    fontSize: 12,
    textAlign: "right",
    marginTop: 6,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "500",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  submitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
