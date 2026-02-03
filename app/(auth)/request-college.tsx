import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { createClient } from '@sanity/client';
import { Link } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// Create Sanity client
const sanityClient = createClient({
  projectId: 'd1luwhf2',
  dataset: 'production',
  apiVersion: '2024-01-01',
  token: 'skjrxgsL8YXlkxiwYXTISMRU3FLKyeGSboaLyd9ZnnFcdfP3EPrs750y3vaOilG8GxOcQEd8E7epCuDOeRD9T5oopG0H8gupZKwfyRAp46anXfxdkiL9Twx4cqK1hEmqyVZnNkb05D3hKbIqPM2v83SKQALjTsKKPJ5KVVD6igX6R3ZWDzX0',
  useCdn: false,
});

export default function RequestCollegePage() {
  const { colors, isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    enrollmentNumber: '',
    collegeAddress: '',
    collegeEmail: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return false;
    }
    if (!formData.enrollmentNumber.trim()) {
      Alert.alert('Error', 'Please enter your college enrollment number');
      return false;
    }
    if (!formData.collegeAddress.trim()) {
      Alert.alert('Error', 'Please enter your college address');
      return false;
    }
    if (!formData.collegeEmail.trim()) {
      Alert.alert('Error', 'Please enter your college email ID');
      return false;
    }
    if (!formData.collegeEmail.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      // Save to Sanity
      const sanityDoc = {
        _type: 'collegeRequest',
        studentName: formData.name,
        enrollmentNumber: formData.enrollmentNumber,
        collegeName: formData.collegeEmail.split('@')[1], // Extract college name from email
        collegeAddress: formData.collegeAddress,
        collegeEmail: formData.collegeEmail,
        studentEmail: formData.collegeEmail,
        status: 'pending',
        requestDate: new Date().toISOString(),
      };

      console.log('Submitting college request to Sanity:', sanityDoc);
      const result = await sanityClient.create(sanityDoc);
      console.log('College request saved to Sanity:', result);

      Alert.alert(
        'Request Submitted!',
        'Your college request has been submitted successfully. We will verify your details and add your college within 24-48 hours.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate back to signup
              // You can use router.back() if you have router
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error submitting college request:', error);
      Alert.alert(
        'Error',
        'Failed to submit your request. Please try again or contact support@thriftz.in'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity style={styles.backButton}>
                <IconSymbol size={24} name="chevron.left" color={colors.text} />
              </TouchableOpacity>
            </Link>
            <ThemedText style={[styles.title, { color: colors.text }]}>
              Bring Thriftz to Your Campus
            </ThemedText>
          </View>

          {/* Description */}
          <View style={styles.description}>
            <ThemedText style={[styles.descriptionText, { color: colors.text }]}>
              Don't see your college listed? Fill out the form below and we'll verify your details to add your college to Thriftz.
            </ThemedText>
            <ThemedText style={[styles.emailText, { color: colors.tint }]}>
              support@thriftz.in
            </ThemedText>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Name */}
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.label, { color: colors.text }]}>
                Your Name *
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.neutral,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Enter your full name"
                placeholderTextColor={colors.textSecondary}
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
              />
            </View>

            {/* Enrollment Number */}
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.label, { color: colors.text }]}>
                College Enrollment Number *
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.neutral,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Enter your enrollment number"
                placeholderTextColor={colors.textSecondary}
                value={formData.enrollmentNumber}
                onChangeText={(value) => handleInputChange('enrollmentNumber', value)}
              />
            </View>

            {/* College Address */}
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.label, { color: colors.text }]}>
                College Address *
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: colors.neutral,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Enter your college address"
                placeholderTextColor={colors.textSecondary}
                value={formData.collegeAddress}
                onChangeText={(value) => handleInputChange('collegeAddress', value)}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* College Email */}
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.label, { color: colors.text }]}>
                College Email ID *
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.neutral,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Enter your college email ID"
                placeholderTextColor={colors.textSecondary}
                value={formData.collegeEmail}
                onChangeText={(value) => handleInputChange('collegeEmail', value)}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: colors.tint },
                loading && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <ThemedText style={styles.submitButtonText}>
                  Submit Request
                </ThemedText>
              )}
            </TouchableOpacity>

            {/* Note */}
            <View style={styles.note}>
              <ThemedText style={[styles.noteText, { color: colors.textSecondary }]}>
                Note: We will verify your details within 24-48 hours. Once verified, your college will be added to Thriftz and you'll be able to sign up.
              </ThemedText>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    color: '#000',
  },
  description: {
    marginBottom: 30,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
    color: '#333',
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    paddingTop: 12,
  },
  submitButton: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  note: {
    marginTop: 20,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
  },
});
