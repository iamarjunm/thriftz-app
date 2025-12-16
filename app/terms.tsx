import { View, ScrollView, StyleSheet } from 'react-native';
import { Stack, router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TouchableOpacity } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceScreen() {
  const { colors } = useTheme();

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: 'Terms of Service',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 8 }}>
              <IconSymbol size={24} name="chevron.left" color={colors.tint} />
            </TouchableOpacity>
          ),
        }} 
      />
      <ThemedView style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <ThemedText type="title" style={styles.title}>Terms of Service</ThemedText>
          <ThemedText style={styles.date}>Last Updated: November 9, 2025</ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>1. Acceptance of Terms</ThemedText>
          <ThemedText style={styles.paragraph}>
            By accessing and using Thriftz ("the App"), you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use the App.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>2. Description of Service</ThemedText>
          <ThemedText style={styles.paragraph}>
            Thriftz is a peer-to-peer marketplace platform that enables users to buy and sell second-hand items. We provide the platform for transactions but are not party to any agreements between buyers and sellers.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>3. User Accounts</ThemedText>
          <ThemedText style={styles.paragraph}>
            • You must be at least 18 years old to create an account{'\n'}
            • You are responsible for maintaining the confidentiality of your account credentials{'\n'}
            • You are responsible for all activities that occur under your account{'\n'}
            • You must provide accurate and complete information when creating your account{'\n'}
            • You agree to notify us immediately of any unauthorized use of your account
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>4. User Conduct</ThemedText>
          <ThemedText style={styles.paragraph}>
            You agree not to:{'\n'}
            • Post false, misleading, or fraudulent listings{'\n'}
            • Violate any laws or regulations{'\n'}
            • Infringe on intellectual property rights{'\n'}
            • Harass, abuse, or harm other users{'\n'}
            • Upload malicious code or viruses{'\n'}
            • Use the platform for any illegal activities{'\n'}
            • Sell prohibited or restricted items
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>5. Listings and Transactions</ThemedText>
          <ThemedText style={styles.paragraph}>
            • Sellers are responsible for accurate descriptions and images of their items{'\n'}
            • Sellers must fulfill orders in a timely manner{'\n'}
            • Buyers are responsible for reviewing listings before purchase{'\n'}
            • All transactions are between buyers and sellers; Thriftz is not responsible for disputes{'\n'}
            • Payment processing is handled through secure third-party providers
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>6. Fees and Payments</ThemedText>
          <ThemedText style={styles.paragraph}>
            • We may charge fees for certain services, which will be clearly communicated{'\n'}
            • All fees are non-refundable unless otherwise stated{'\n'}
            • You are responsible for any taxes applicable to your transactions
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>7. Intellectual Property</ThemedText>
          <ThemedText style={styles.paragraph}>
            • All content on the App is owned by Thriftz or its licensors{'\n'}
            • You retain ownership of content you post but grant us a license to use it{'\n'}
            • You may not copy, modify, or distribute our content without permission
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>8. Disclaimer of Warranties</ThemedText>
          <ThemedText style={styles.paragraph}>
            THE APP IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE APP WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>9. Limitation of Liability</ThemedText>
          <ThemedText style={styles.paragraph}>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, THRIFTZ SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE APP.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>10. Account Termination</ThemedText>
          <ThemedText style={styles.paragraph}>
            We reserve the right to suspend or terminate your account at any time for violations of these terms or for any other reason at our sole discretion.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>11. Changes to Terms</ThemedText>
          <ThemedText style={styles.paragraph}>
            We may modify these terms at any time. Continued use of the App after changes constitutes acceptance of the new terms.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>12. Contact Information</ThemedText>
          <ThemedText style={styles.paragraph}>
            For questions about these Terms of Service, please contact us at:{'\n'}
            Email: support@thriftz.in{'\n'}
            Website: https://thriftz.in
          </ThemedText>
        </ScrollView>
      </ThemedView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
});
