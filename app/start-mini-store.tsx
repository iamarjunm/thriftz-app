import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { Alert, Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SUPPORT_EMAIL = 'contact@mujthriftz.in';
const WHATSAPP_E164 = '+919999999999';

export default function StartMiniStoreScreen() {
  const router = useRouter();
  const { colors } = useTheme();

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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.background }]} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Start a mini store</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.content}>
        <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.heroIcon, { backgroundColor: `${colors.highlight}18` }]}>
            <IconSymbol name="storefront.fill" size={22} color={colors.highlight} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.text }]}>Sell more with your own mini store</Text>
          <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>We’ll help you set it up, curate products, and feature your store.</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Contact</Text>

          <TouchableOpacity style={[styles.action, { borderColor: colors.border }]} onPress={openWhatsApp} activeOpacity={0.85}>
            <View style={[styles.actionIcon, { backgroundColor: '#22C55E15' }]}>
              <IconSymbol name="message.fill" size={18} color="#22C55E" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>Chat on WhatsApp</Text>
              <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{WHATSAPP_E164}</Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.action, { borderColor: colors.border }]} onPress={openEmail} activeOpacity={0.85}>
            <View style={[styles.actionIcon, { backgroundColor: `${colors.tint}15` }]}>
              <IconSymbol name="info.circle.fill" size={18} color={colors.tint} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>Email us</Text>
              <Text style={[styles.actionSubtitle, { color: colors.textSecondary }]}>{SUPPORT_EMAIL}</Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>What you’ll get</Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>- Store branding + banner</Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>- Product catalog assistance</Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>- Featured placement opportunities</Text>
          <Text style={[styles.bullet, { color: colors.textSecondary }]}>- Support from our team</Text>
        </View>

        <Text style={[styles.note, { color: colors.textSecondary }]}>Tell us what you want to sell and we’ll respond within 24 hours.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', flex: 1, textAlign: 'center' },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 14 },
  hero: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 16, fontWeight: '900' },
  heroSubtitle: { fontSize: 13, lineHeight: 18 },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: '900' },
  action: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { fontSize: 14, fontWeight: '900' },
  actionSubtitle: { fontSize: 12, marginTop: 2 },
  bullet: { fontSize: 13, lineHeight: 18 },
  note: { fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 6 },
});
