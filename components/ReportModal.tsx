// components/ReportModal.tsx
import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { IconSymbol } from './ui/icon-symbol';

interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (reason: string, description: string) => Promise<void>;
  title: string;
}

const REPORT_REASONS = [
  { label: "It's spam", value: "spam" },
  { label: "I just don't like it", value: "dislike" },
  { label: "Scam or fraud", value: "scam" },
  { label: "Sale of illegal goods", value: "illegal_goods" },
  { label: "Nudity or sexual activity", value: "sexual" },
  { label: "Hate speech or symbols", value: "hate_speech" },
  { label: "False information", value: "false_info" },
  { label: "Bullying or harassment", value: "bullying" },
  { label: "Violence or dangerous organizations", value: "violence" },
  { label: "Intellectual property violation", value: "ip_violation" },
  { label: "Suicide or self-injury", value: "self_injury" },
  { label: "Eating disorders", value: "eating_disorders" },
  { label: "Something else", value: "other" },
];

export function ReportModal({ visible, onClose, onSubmit, title }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { colors } = useTheme();

  const handleSubmit = async () => {
    if (!selectedReason) {
      alert("Please select a reason for reporting.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit(selectedReason, description);
      // Reset form
      setSelectedReason(null);
      setDescription('');
    } catch (error) {
      console.error("Report submission failed:", error);
      alert("Failed to submit report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <TouchableOpacity 
            style={styles.backdrop} 
            activeOpacity={1} 
            onPress={onClose}
        />
        <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <IconSymbol name="xmark" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Why are you reporting this?</Text>
            
            <View style={styles.reasonsContainer}>
              {REPORT_REASONS.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.reasonOption,
                    selectedReason === item.value && { backgroundColor: `${colors.tint}20`, borderColor: colors.tint }
                  ]}
                  onPress={() => setSelectedReason(item.value)}
                >
                  <Text style={[
                      styles.reasonText, 
                      { color: selectedReason === item.value ? colors.tint : colors.text }
                    ]}>
                    {item.label}
                  </Text>
                  {selectedReason === item.value && (
                    <IconSymbol name="checkmark.circle.fill" size={20} color={colors.tint} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 20 }]}>Additional Details (Optional)</Text>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              placeholder="Please provide any additional context..."
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
             <TouchableOpacity 
                style={[styles.cancelButton, { borderColor: colors.border }]} 
                onPress={onClose}
                disabled={isSubmitting}
             >
                <Text style={{ color: colors.text }}>Cancel</Text>
             </TouchableOpacity>
             
             <TouchableOpacity 
                style={[
                    styles.submitButton, 
                    { backgroundColor: colors.danger, opacity: (!selectedReason || isSubmitting) ? 0.5 : 1 }
                ]} 
                onPress={handleSubmit}
                disabled={!selectedReason || isSubmitting}
             >
                {isSubmitting ? (
                    <ActivityIndicator color="#fff" size="small" />
                ) : (
                    <Text style={{ color: '#fff', fontWeight: '600' }}>Submit Report</Text>
                )}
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
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 30, // Safe area padding
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  contentScroll: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  reasonsContainer: {
    gap: 8,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
  },
  reasonText: {
    fontSize: 15,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    height: 100,
    fontSize: 15,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    flex: 2,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
