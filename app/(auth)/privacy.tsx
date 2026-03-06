import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Stack } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

export default function PrivacyPolicyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Privacy Policy' }} />
      <ThemedView style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <ThemedText type="title" style={styles.title}>Privacy Policy</ThemedText>
          <ThemedText style={styles.date}>Last Updated: November 9, 2025</ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>1. Introduction</ThemedText>
          <ThemedText style={styles.paragraph}>
            Welcome to Thriftz ("we," "our," or "us"). We respect your privacy and are committed to protecting your personal data. This privacy policy explains how we collect, use, and protect your information when you use our mobile application.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>2. Information We Collect</ThemedText>
          <ThemedText style={styles.paragraph}>
            <ThemedText style={styles.bold}>Personal Information:</ThemedText>{'\n'}
            • Name and email address{'\n'}
            • Phone number (optional){'\n'}
            • Profile picture{'\n'}
            • Payment information (processed securely by third-party providers){'\n'}
            • Shipping and billing addresses{'\n\n'}

            <ThemedText style={styles.bold}>Automatically Collected Information:</ThemedText>{'\n'}
            • Device information (model, operating system, unique identifiers){'\n'}
            • Usage data (features used, time spent, interactions){'\n'}
            • Location data (with your permission){'\n'}
            • Log data (IP address, access times, app crashes)
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>3. How We Use Your Information</ThemedText>
          <ThemedText style={styles.paragraph}>
            We use your information to:{'\n'}
            • Provide and maintain our services{'\n'}
            • Process your transactions{'\n'}
            • Communicate with you about your account and orders{'\n'}
            • Send you marketing communications (with your consent){'\n'}
            • Improve and personalize your experience{'\n'}
            • Detect and prevent fraud{'\n'}
            • Comply with legal obligations{'\n'}
            • Analyze usage patterns and trends
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>4. Information Sharing</ThemedText>
          <ThemedText style={styles.paragraph}>
            We may share your information with:{'\n'}
            • Other users (name, profile picture for transactions){'\n'}
            • Service providers (payment processors, hosting services){'\n'}
            • Law enforcement when required by law{'\n'}
            • Business partners (with your consent){'\n\n'}

            We do NOT sell your personal information to third parties.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>5. Data Security</ThemedText>
          <ThemedText style={styles.paragraph}>
            We implement appropriate technical and organizational measures to protect your personal data, including:{'\n'}
            • Encryption of data in transit and at rest{'\n'}
            • Secure authentication with Firebase{'\n'}
            • Regular security audits{'\n'}
            • Limited access to personal data{'\n\n'}

            However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>6. Your Rights</ThemedText>
          <ThemedText style={styles.paragraph}>
            You have the right to:{'\n'}
            • Access your personal data{'\n'}
            • Correct inaccurate data{'\n'}
            • Request deletion of your data{'\n'}
            • Object to processing of your data{'\n'}
            • Withdraw consent at any time{'\n'}
            • Export your data{'\n'}
            • Lodge a complaint with a supervisory authority
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>7. Data Retention</ThemedText>
          <ThemedText style={styles.paragraph}>
            We retain your personal data for as long as necessary to provide our services and comply with legal obligations. When you delete your account, we will delete or anonymize your personal data within 90 days, except where we are required to retain it by law.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>8. Cookies and Tracking</ThemedText>
          <ThemedText style={styles.paragraph}>
            We use cookies and similar tracking technologies to track activity on our app and store certain information. You can control cookies through your device settings.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>9. Third-Party Services</ThemedText>
          <ThemedText style={styles.paragraph}>
            Our app uses third-party services that may collect information:{'\n'}
            • Firebase (authentication and analytics){'\n'}
            • Google Sign-In{'\n'}
            • Sanity (content management){'\n'}
            • Payment processors{'\n\n'}

            These services have their own privacy policies, which we encourage you to review.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>10. Children's Privacy</ThemedText>
          <ThemedText style={styles.paragraph}>
            Our service is not intended for users under 18 years of age. We do not knowingly collect personal information from children. If you are a parent and believe your child has provided us with personal data, please contact us.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>11. International Data Transfers</ThemedText>
          <ThemedText style={styles.paragraph}>
            Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your data in accordance with this privacy policy.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>12. User Generated Content (EULA)</ThemedText>
          <ThemedText style={styles.paragraph}>
            As a user of Thriftz, you are solely responsible for the content you post, publish, and share. As part of our End User License Agreement (EULA), there is no tolerance for objectionable content or abusive users. If you engage in posting abusive, offensive, threatening, or illegal content, or engage with other users in an abusive manner, your account and access to the app will be permanently terminated without notice. All user listings are subject to community flagging and manual review.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>13. Changes to This Privacy Policy</ThemedText>
          <ThemedText style={styles.paragraph}>
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.
          </ThemedText>

          <ThemedText type="subtitle" style={styles.sectionTitle}>14. Contact Us</ThemedText>
          <ThemedText style={styles.paragraph}>
            If you have any questions about this Privacy Policy, please contact us:{'\n\n'}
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
    paddingTop: 60,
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
  bold: {
    fontWeight: '600',
  },
});
