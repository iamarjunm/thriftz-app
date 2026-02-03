import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { createClient } from '@sanity/client';
import { Link } from 'expo-router';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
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
              Don't see your college listed? Send us an email with your college details and we'll verify your information to add your college to Thriftz.
            </ThemedText>
          </View>

          {/* Email Information */}
          <View style={styles.emailInfo}>
            <View style={styles.emailHeader}>
              <IconSymbol size={32} name="paperplane.fill" color="#007AFF" />
              <ThemedText style={[styles.emailTitle, { color: colors.text }]}>
                Send Your Request to:
              </ThemedText>
            </View>
            
            <TouchableOpacity style={styles.emailButton}>
              <ThemedText style={styles.emailAddress}>support@thriftz.in</ThemedText>
            </TouchableOpacity>

            <View style={styles.infoSection}>
              <ThemedText style={[styles.infoTitle, { color: colors.text }]}>
                Please include the following information in your email:
              </ThemedText>
              
              <View style={styles.infoList}>
                <View style={styles.infoItem}>
                  <IconSymbol size={16} name="checkmark.circle" color="#4CAF50" />
                  <ThemedText style={[styles.infoText, { color: colors.text }]}>
                    Your Full Name
                  </ThemedText>
                </View>
                
                <View style={styles.infoItem}>
                  <IconSymbol size={16} name="checkmark.circle" color="#4CAF50" />
                  <ThemedText style={[styles.infoText, { color: colors.text }]}>
                    College Name
                  </ThemedText>
                </View>
                
                <View style={styles.infoItem}>
                  <IconSymbol size={16} name="checkmark.circle" color="#4CAF50" />
                  <ThemedText style={[styles.infoText, { color: colors.text }]}>
                    College Address
                  </ThemedText>
                </View>
                
                <View style={styles.infoItem}>
                  <IconSymbol size={16} name="checkmark.circle" color="#4CAF50" />
                  <ThemedText style={[styles.infoText, { color: colors.text }]}>
                    Registration/Enrollment Number
                  </ThemedText>
                </View>
                
                <View style={styles.infoItem}>
                  <IconSymbol size={16} name="checkmark.circle" color="#4CAF50" />
                  <ThemedText style={[styles.infoText, { color: colors.text }]}>
                    College Email ID
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Timeline */}
            <View style={styles.timeline}>
              <IconSymbol size={20} name="bolt.fill" color="#FF9800" />
              <ThemedText style={[styles.timelineText, { color: colors.textSecondary }]}>
                We'll review your request and add your college within 24-48 hours after verification.
              </ThemedText>
            </View>
          </View>

          {/* Back Button */}
          <View style={styles.backSection}>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity style={[styles.backToSignupButton, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.backToSignupText}>
                  Back to Sign Up
                </ThemedText>
              </TouchableOpacity>
            </Link>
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
  emailInfo: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  emailTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
    color: '#333',
  },
  emailButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  emailAddress: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoSection: {
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 16,
    marginLeft: 12,
    color: '#333',
  },
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
  },
  timelineText: {
    fontSize: 14,
    marginLeft: 8,
    color: '#666',
  },
  backSection: {
    alignItems: 'center',
  },
  backToSignupButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  backToSignupText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
