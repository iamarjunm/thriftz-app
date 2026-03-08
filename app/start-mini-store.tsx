import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Animated, Image, Linking, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const SUPPORT_EMAIL = 'support@thriftz.in';
const WHATSAPP_E164 = '+917204185491';
const INSTAGRAM_HANDLE = 'thriftz.marketplace';

export default function StartMiniStoreScreen() {
  const { alert: showAlert } = useCustomshowAlert();
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Liquid animation values for Aurora background
  const liquidAnim1 = useRef(new Animated.Value(0)).current;
  const liquidAnim2 = useRef(new Animated.Value(0)).current;
  const liquidAnim3 = useRef(new Animated.Value(0)).current;

  // Entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(translateYAnim, {
        toValue: 0,
        tension: 50,
        friction: 9,
        useNativeDriver: true,
      })
    ]).start();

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
  }, [liquidAnim1, liquidAnim2, liquidAnim3, fadeAnim, translateYAnim]);

  const openEmail = useCallback(async () => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Mini Store Enquiry')}`;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      showAlert('No email app found', SUPPORT_EMAIL);
      return;
    }
    Linking.openURL(url);
  }, []);

  const openWhatsApp = useCallback(async () => {
    const phone = WHATSAPP_E164.replace(/[^0-9]/g, '');
    const text = encodeURIComponent('Hi Thriftz team! I want to start my own mini store.');
    const url = `https://wa.me/${phone}?text=${text}`;

    const can = await Linking.canOpenURL(url);
    if (!can) {
      showAlert('WhatsApp not available', 'Please install WhatsApp or contact us via email.');
      return;
    }
    Linking.openURL(url);
  }, []);

  const openInstagram = useCallback(async () => {
    const url = `https://www.instagram.com/${INSTAGRAM_HANDLE}`;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      showAlert('Instagram not available', `Please visit instagram.com/${INSTAGRAM_HANDLE}`);
      return;
    }
    Linking.openURL(url);
  }, []);

  const renderFeatureItem = (title: string, desc: string, icon: 'bag.fill' | 'sparkles' | 'list.bullet' | 'star.fill') => (
    <View style={styles.featureItem}>
      <View style={[styles.featureIconWrap, { backgroundColor: colors.background }]}>
        <IconSymbol name={icon} size={20} color={colors.text} />
      </View>
      <View style={styles.featureTextWrap}>
        <Text style={[styles.featureTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>{desc}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Liquid Background - Similar to Login */}
      <View style={styles.liquidBackground}>
        <Animated.View
          style={[
            styles.liquidBlobTop,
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
            styles.liquidBlobBottom,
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
            styles.liquidBlobCenter,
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
      </View>

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: translateYAnim }]
            }}
          >
            {/* Hero Section */}
            <View style={styles.heroSection}>
              <View style={[styles.iconContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Image
                  source={require('@/assets/icon_main.png')}
                  style={styles.heroImage}
                  resizeMode="contain"
                />
              </View>

              <Text style={[styles.heroTitle, { color: colors.text }]}>Start Your Store</Text>
              <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
                Launch your own student-led brand. We handle the storefront, marketing, and payments.
              </Text>
            </View>

            {/* Features Simple List */}
            <View style={[styles.sectionContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>What we provide</Text>
              {renderFeatureItem('Zero Hassle Payments', 'Direct bank transfers, fully audited.', 'bag.fill')}
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              {renderFeatureItem('Custom Branding', 'Beautiful storefront and custom banners.', 'sparkles')}
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              {renderFeatureItem('Data Insights', 'Powerful analytics for your store.', 'list.bullet')}
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              {renderFeatureItem('Premium Support', 'Priority assistance 24/7.', 'star.fill')}
            </View>

            {/* Contact Simple List */}
            <View style={[styles.sectionContainer, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 20 }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Get in Touch</Text>

              <TouchableOpacity style={styles.actionRow} onPress={openWhatsApp} activeOpacity={0.7}>
                <View style={[styles.actionIcon, { backgroundColor: 'rgba(34,197,94,0.1)' }]}>
                  <IconSymbol name="message.fill" size={20} color="#22C55E" />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={[styles.actionTitle, { color: colors.text }]}>WhatsApp Us</Text>
                  <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>Instant response</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <TouchableOpacity style={styles.actionRow} onPress={openInstagram} activeOpacity={0.7}>
                <View style={[styles.actionIcon, { backgroundColor: 'rgba(228,64,95,0.1)' }]}>
                  <IconSymbol name="heart.fill" size={20} color="#E4405F" />
                </View>
                <View style={styles.actionTextContainer}>
                  <Text style={[styles.actionTitle, { color: colors.text }]}>Instagram DM</Text>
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
                  <Text style={[styles.actionTitle, { color: colors.text }]}>Email Support</Text>
                  <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{SUPPORT_EMAIL}</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      {/* Persistent Bottom Action Button */}
      <View style={[
        styles.bottomActionContainer,
        {
          paddingBottom: Math.max(insets.bottom, 20),
          backgroundColor: colors.background,
          borderTopColor: colors.border
        }
      ]}>
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: colors.text }]}
          activeOpacity={0.8}
          onPress={openWhatsApp}
        >
          <Text style={[styles.primaryButtonText, { color: colors.background }]}>Message Us to Start Base</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  liquidBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    opacity: 0.8,
  },
  liquidBlobTop: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    filter: 'blur(50px)' as any,
  },
  liquidBlobBottom: {
    position: 'absolute',
    bottom: -50,
    right: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    filter: 'blur(50px)' as any,
  },
  liquidBlobCenter: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    width: 200,
    height: 200,
    borderRadius: 100,
    filter: 'blur(60px)' as any,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 32,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
  },
  heroImage: {
    width: 50,
    height: 50,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  heroSubtitle: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 16,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  sectionContainer: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  featureIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureTextWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  featureDesc: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  bottomActionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 16,
    paddingHorizontal: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  primaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'Montserrat',
  }
});
