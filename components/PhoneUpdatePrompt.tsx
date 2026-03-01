import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { auth } from '@/lib/firebase';
import { sanityClient } from '@/lib/sanity';
import React, { useEffect, useState } from 'react';
import { Dimensions, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface PhoneUpdatePromptProps {
  visible: boolean;
  onClose: () => void;
  userDisplayName?: string;
}

export function PhoneUpdatePrompt({ visible, onClose, userDisplayName }: PhoneUpdatePromptProps) {
  const { alert } = useCustomAlert();
  const { colors } = useTheme();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    // Validate phone number format
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
    setIsValid(phoneRegex.test(phoneNumber) && phoneNumber.length >= 10);
  }, [phoneNumber]);

  const handleSubmit = async () => {
    if (!isValid || !auth.currentUser) return;

    setLoading(true);
    try {
      const uid = auth.currentUser.uid;
      
      // Update Sanity profile with phone number
      const result = await sanityClient
        .patch({ query: `*[_type == "userProfile" && uid == $uid][0]`, params: { uid } })
        .set({ phone: phoneNumber.trim() })
        .commit();

      console.log('Phone number updated in Sanity:', result);
      
      alert(
        'Success!',
        'Your phone number has been updated successfully.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (error) {
      console.error('Error updating phone number:', error);
      alert(
        'Error',
        'Failed to update phone number. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    alert(
      'Skip Phone Number',
      'You can update your phone number later in your profile settings. Having a phone number helps with order delivery and account security.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Skip', style: 'destructive', onPress: onClose },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
              <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <IconSymbol name="info.circle.fill" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <View style={[styles.iconContainer, { backgroundColor: `${colors.tint}20` }]}>
              <IconSymbol name="person.circle.fill" size={32} color={colors.tint} />
            </View>
            
            <Text style={[styles.title, { color: colors.text }]}>
              Add Your Phone Number
            </Text>
            
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Hi {userDisplayName || 'there'}! Adding your phone number helps us contact you about your orders and improves account security.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Phone Number</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="+91 98765 43210"
                placeholderTextColor={colors.textSecondary}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                maxLength={20}
                autoCapitalize="none"
                autoComplete="tel"
              />
              {!isValid && phoneNumber.length > 0 && (
                <Text style={[styles.errorText, { color: '#FF6B6B' }]}>
                  Please enter a valid phone number
                </Text>
              )}
            </View>

            <Text style={[styles.note, { color: colors.textSecondary }]}>
              We'll only use your number for order updates and account security. You can change this anytime in your profile.
            </Text>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                {
                  backgroundColor: isValid ? colors.tint : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={handleSubmit}
              disabled={!isValid || loading}
            >
              <Text style={[
                styles.submitButtonText,
                { color: isValid ? '#FFFFFF' : colors.textSecondary }
              ]}>
                {loading ? 'Updating...' : 'Update Phone Number'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleSkip} style={styles.skipButtonContainer}>
              <Text style={[styles.skipButtonText, { color: colors.textSecondary }]}>
                I'll do this later
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: Dimensions.get('window').height * 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  skipButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 4,
  },
  note: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  skipButtonContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  skipButtonText: {
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});
