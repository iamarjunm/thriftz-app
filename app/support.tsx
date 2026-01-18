import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { Linking, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SupportScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const handleContactPress = (type: 'instagram' | 'email') => {
    if (type === 'instagram') {
      Linking.openURL('https://instagram.com/muj_thriftz');
    } else if (type === 'email') {
      Linking.openURL('mailto:mujthriftz@gmail.com');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.card }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={20} color={colors.text} />
        </TouchableOpacity>
        <ThemedText style={[styles.title, { color: colors.text }]}>Help & Support</ThemedText>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <IconSymbol name="message.fill" size={24} color={colors.icon} />
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>Contact Us</ThemedText>
          </View>
          
          <ThemedText style={[styles.sectionDescription, { color: colors.textSecondary }]}>
            Get in touch with us through any of the following channels:
          </ThemedText>

          <TouchableOpacity
            style={[styles.contactItem, { backgroundColor: colors.background }]}
            onPress={() => handleContactPress('instagram')}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#E4405F' }]}>
              <IconSymbol name="tag.fill" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.contactInfo}>
              <ThemedText style={[styles.contactTitle, { color: colors.text }]}>Instagram</ThemedText>
              <ThemedText style={[styles.contactValue, { color: colors.textSecondary }]}>@muj_thriftz</ThemedText>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.contactItem, { backgroundColor: colors.background }]}
            onPress={() => handleContactPress('email')}
          >
            <View style={[styles.iconContainer, { backgroundColor: colors.tint }]}>
              <IconSymbol name="message.fill" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.contactInfo}>
              <ThemedText style={[styles.contactTitle, { color: colors.text }]}>Email</ThemedText>
              <ThemedText style={[styles.contactValue, { color: colors.textSecondary }]}>mujthriftz@gmail.com</ThemedText>
            </View>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <IconSymbol name="clock" size={24} color={colors.icon} />
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>Support Hours</ThemedText>
          </View>
          
          <ThemedText style={[styles.sectionDescription, { color: colors.textSecondary }]}>
            We're here to help you 24/7
          </ThemedText>
          
          <View style={[styles.infoBox, { backgroundColor: colors.background }]}>
            <ThemedText style={[styles.infoText, { color: colors.text }]}>
              Monday - Friday: 9:00 AM - 6:00 PM
            </ThemedText>
            <ThemedText style={[styles.infoText, { color: colors.text }]}>
              Saturday - Sunday: 10:00 AM - 4:00 PM
            </ThemedText>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <IconSymbol name="questionmark.circle.fill" size={24} color={colors.icon} />
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>Frequently Asked Questions</ThemedText>
          </View>
          
          <TouchableOpacity style={styles.faqItem}>
            <ThemedText style={[styles.faqQuestion, { color: colors.text }]}>How do I create a listing?</ThemedText>
            <IconSymbol name="chevron.right" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.faqItem}>
            <ThemedText style={[styles.faqQuestion, { color: colors.text }]}>How do I make a purchase?</ThemedText>
            <IconSymbol name="chevron.right" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.faqItem}>
            <ThemedText style={[styles.faqQuestion, { color: colors.text }]}>How do I contact support?</ThemedText>
            <IconSymbol name="chevron.right" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInfo: {
    flex: 1,
    marginLeft: 16,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 14,
  },
  infoBox: {
    padding: 16,
    borderRadius: 12,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  faqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});
