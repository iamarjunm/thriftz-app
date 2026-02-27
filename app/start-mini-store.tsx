import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Alert, Animated, Dimensions, Image, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const SUPPORT_EMAIL = 'support@thriftz.in';
const WHATSAPP_E164 = '+917204185491';
const INSTAGRAM_HANDLE = 'thriftz.marketplace';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Responsive sizing functions
const scaleSize = (size: number) => (SCREEN_WIDTH / 375) * size;
const scaleFont = (size: number) => Math.min((SCREEN_WIDTH / 375) * size, size * 1.2);

export default function StartMiniStoreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Liquid animation values for Aurora background
  const liquidAnim1 = useRef(new Animated.Value(0)).current;
  const liquidAnim2 = useRef(new Animated.Value(0)).current;
  const liquidAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateLiquid = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim1, { toValue: 1, duration: 8000, useNativeDriver: true }),
          Animated.timing(liquidAnim1, { toValue: 0, duration: 8000, useNativeDriver: true }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim2, { toValue: 1, duration: 10000, useNativeDriver: true }),
          Animated.timing(liquidAnim2, { toValue: 0, duration: 10000, useNativeDriver: true }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(liquidAnim3, { toValue: 1, duration: 12000, useNativeDriver: true }),
          Animated.timing(liquidAnim3, { toValue: 0, duration: 12000, useNativeDriver: true }),
        ])
      ).start();
    };

    animateLiquid();
  }, [liquidAnim1, liquidAnim2, liquidAnim3]);

  const openEmail = useCallback(async () => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Mini Store Enquiry')}`;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert('No email app found', SUPPORT_EMAIL);
      return;
    }
    Linking.openURL(url);
  }, []);

  const openWhatsApp = useCallback(async () => {
    const phone = WHATSAPP_E164.replace(/[^0-9]/g, '');
    const text = encodeURIComponent('Hi Thriftz team! I want to start my own mini store.');
    const url = Platform.select({
      ios: `https://wa.me/${phone}?text=${text}`,
      default: `https://wa.me/${phone}?text=${text}`,
    })!;

    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert('WhatsApp not available', 'Please install WhatsApp or contact us via email.');
      return;
    }
    Linking.openURL(url);
  }, []);

  const openInstagram = useCallback(async () => {
    const url = `https://www.instagram.com/${INSTAGRAM_HANDLE}`;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert('Instagram not available', `Please visit instagram.com/${INSTAGRAM_HANDLE}`);
      return;
    }
    Linking.openURL(url);
  }, []);

  return (
    <View style={styles.container}>
      {/* Liquid Aurora Background */}
      <View style={styles.liquidBackground}>
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#5227FF',
              opacity: 0.15,
              transform: [
                { translateX: liquidAnim1.interpolate({ inputRange: [0, 1], outputRange: [-100, 100] }) },
                { translateY: liquidAnim1.interpolate({ inputRange: [0, 1], outputRange: [-50, 50] }) },
                { scale: liquidAnim1.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.2, 1] }) },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#FF9FFC',
              opacity: 0.15,
              transform: [
                { translateX: liquidAnim2.interpolate({ inputRange: [0, 1], outputRange: [80, -80] }) },
                { translateY: liquidAnim2.interpolate({ inputRange: [0, 1], outputRange: [60, -60] }) },
                { scale: liquidAnim2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1.1, 0.8] }) },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.liquidBlob,
            {
              backgroundColor: '#B19EEF',
              opacity: 0.1,
              transform: [
                { translateX: liquidAnim3.interpolate({ inputRange: [0, 1], outputRange: [-60, 60] }) },
                { translateY: liquidAnim3.interpolate({ inputRange: [0, 1], outputRange: [80, -80] }) },
                { scale: liquidAnim3.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1.1, 0.9, 1.1] }) },
              ],
            },
          ]}
        />
        {/* Subtle dark overlay for dark mode readability */}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background === '#000000' || colors.background === '#121212' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)' }]} />
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.background === '#000000' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Image
              source={require('@/assets/icon_main.png')}
              style={styles.heroImage}
              resizeMode="contain"
            />
            <Text style={[styles.heroTitle, { color: colors.text }]}>Sell on Campus</Text>
            <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
              Launch your own student-led brand. We handle the storefront, marketing, and payments—you focus on what you do best.
            </Text>
          </View>

          {/* Premium Glassmorphism Contact Card */}
          <View style={[styles.glassCard, { backgroundColor: colors.background === '#000000' ? 'rgba(30,30,30,0.6)' : 'rgba(255,255,255,0.8)' }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Get in Touch</Text>

            <TouchableOpacity style={styles.actionRow} onPress={openWhatsApp} activeOpacity={0.7}>
              <View style={[styles.actionIcon, { backgroundColor: '#22C55E15' }]}>
                <IconSymbol name="message.fill" size={20} color="#22C55E" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>Message on WhatsApp</Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>Instant response</Text>
              </View>
              <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <TouchableOpacity style={styles.actionRow} onPress={openInstagram} activeOpacity={0.7}>
              <View style={[styles.actionIcon, { backgroundColor: '#E4405F15' }]}>
                <IconSymbol name="heart.fill" size={20} color="#E4405F" />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>DM on Instagram</Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{INSTAGRAM_HANDLE}</Text>
              </View>
              <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <TouchableOpacity style={styles.actionRow} onPress={openEmail} activeOpacity={0.7}>
              <View style={[styles.actionIcon, { backgroundColor: `${colors.tint}15` }]}>
                <IconSymbol name="paperplane.fill" size={20} color={colors.tint} />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>Send an Email</Text>
                <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{SUPPORT_EMAIL}</Text>
              </View>
              <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Features Card - Sleek layout */}
          <View style={[styles.glassCard, { backgroundColor: colors.background === '#000000' ? 'rgba(30,30,30,0.6)' : 'rgba(255,255,255,0.8)' }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>What we provide</Text>

            {[
              { title: 'Zero Hassle Payments', desc: 'Direct bank transfers, fully audited.', icon: 'banknote' },
              { title: 'Custom Branding', desc: 'Beautiful storefront and custom banners.', icon: 'paintbrush.fill' },
              { title: 'Data Insights', desc: 'Powerful analytics for your store.', icon: 'chart.bar.fill' },
              { title: 'Premium Support', desc: 'Priority assistance 24/7.', icon: 'star.fill' },
            ].map((feature, idx) => (
              <View key={idx} style={styles.featureRow}>
                <View style={[styles.featureIconContainer, { backgroundColor: colors.background === '#000000' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
                  <IconSymbol name={feature.icon as any} size={16} color={colors.text} />
                </View>
                <View style={styles.featureTextContainer}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{feature.desc}</Text>
                </View>
              </View>
            ))}
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Underlay
  },
  liquidBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  liquidBlob: {
    position: 'absolute',
    width: scaleSize(300),
    height: scaleSize(300),
    borderRadius: scaleSize(150),
    // @ts-ignore
    filter: 'blur(60px)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scaleSize(20),
    paddingVertical: scaleSize(10),
  },
  backButton: {
    width: scaleSize(44),
    height: scaleSize(44),
    borderRadius: scaleSize(22),
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: scaleSize(24),
    paddingTop: scaleSize(10),
    gap: scaleSize(24),
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: scaleSize(20),
    marginBottom: scaleSize(10),
  },
  heroImage: {
    width: scaleSize(100),
    height: scaleSize(100),
    borderRadius: scaleSize(28),
    marginBottom: scaleSize(24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  heroTitle: {
    fontSize: scaleFont(32),
    fontWeight: '800',
    marginBottom: scaleSize(12),
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  heroSubtitle: {
    fontSize: scaleFont(16),
    lineHeight: scaleFont(24),
    textAlign: 'center',
    paddingHorizontal: scaleSize(10),
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  glassCard: {
    borderRadius: scaleSize(24),
    padding: scaleSize(24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardTitle: {
    fontSize: scaleFont(20),
    fontWeight: '700',
    marginBottom: scaleSize(20),
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scaleSize(12),
  },
  actionIcon: {
    width: scaleSize(48),
    height: scaleSize(48),
    borderRadius: scaleSize(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scaleSize(16),
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: scaleFont(16),
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
    marginBottom: scaleSize(4),
  },
  actionSubtitle: {
    fontSize: scaleFont(14),
  },
  divider: {
    height: 1,
    opacity: 0.5,
    marginVertical: scaleSize(4),
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scaleSize(16),
  },
  featureIconContainer: {
    width: scaleSize(36),
    height: scaleSize(36),
    borderRadius: scaleSize(18),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scaleSize(16),
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: scaleFont(15),
    fontWeight: '600',
    marginBottom: scaleSize(2),
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  featureDesc: {
    fontSize: scaleFont(13),
  },
});
