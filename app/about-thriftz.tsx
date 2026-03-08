import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

type Founder = {
  name: string;
  role: string;
  bio: string;
  github?: string;
  linkedin?: string;
  avatar: string;
};

type Team = {
  name: string;
  description: string;
  icon: string;
  tint: string;
  bg: string;
};

type TimelineItem = {
  title: string;
  heading: string;
  body: string;
  accent: string;
  icon: string;
};

export default function AboutThriftzScreen() {
  const { alert: showAlert } = useCustomshowAlert();
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const founders = useMemo<Founder[]>(
    () => [
      {
        name: 'S Kaushik Rao',
        role: 'Co-Founder & Product Designer',
        bio: 'UI/UX enthusiast and app developer who believes good design should be felt, not seen. Makes everything functional.',
        github: 'https://github.com/SKaushikRao',
        linkedin: 'https://www.linkedin.com/in/s-kaushik-rao-33336a289/',
        avatar: 'KR',
      },
      {
        name: 'Arjun Malhotra',
        role: 'Co-Founder & Tech Lead',
        bio: 'Full-stack wizard who turns coffee into code. Handles backend magic and database sorcery.',
        github: 'https://github.com/iamarjunm',
        linkedin: 'https://www.linkedin.com/in/arjun-malhotra-a90325217/',
        avatar: 'AM',
      },
    ],
    []
  );

  const teams = useMemo<Team[]>(
    () => [
      {
        name: 'Tech Team',
        description: 'Building the core platform with cutting-edge technologies',
        icon: 'chevron.left',
        tint: colors.tint,
        bg: `${colors.tint}18`,
      },
      {
        name: 'Design Team',
        description: 'Creating beautiful and intuitive user experiences',
        icon: 'sparkles',
        tint: colors.highlight,
        bg: `${colors.highlight}18`,
      },
      {
        name: 'Backend Team',
        description: 'Ensuring everything runs smoothly behind the scenes',
        icon: 'server.rack',
        tint: '#3B82F6',
        bg: '#3B82F618',
      },
      {
        name: 'Mobile Team',
        description: 'Bringing Thriftz to your fingertips',
        icon: 'iphone',
        tint: '#10B981',
        bg: '#10B98118',
      },
      {
        name: 'Marketing Team',
        description: 'Spreading the word about Thriftz',
        icon: 'megaphone.fill',
        tint: '#F59E0B',
        bg: '#F59E0B18',
      },
    ],
    [colors.highlight, colors.tint]
  );

  const timeline = useMemo<TimelineItem[]>(
    () => [
      {
        title: 'Feb 2025',
        heading: 'The Idea Sparked',
        body: 'We noticed students wasting money on new textbooks, throwing away usable furniture, and struggling to connect. Thriftz started as a simple idea: make campus commerce easy, trusted, and sustainable.',
        accent: '#7B61FF',
        icon: 'sparkles',
      },
      {
        title: 'March 2025',
        heading: 'Development Begins',
        body: 'Long nights, lots of coffee, and the first version of Thriftz came to life using React + Firebase + Sanity.',
        accent: '#3B82F6',
        icon: 'chevron.left',
      },
      {
        title: 'April 2025',
        heading: 'Beta Launch',
        body: 'We launched Thriftz beta to a small group. The feedback was incredible—students loved the convenience and community vibe.',
        accent: '#EC4899',
        icon: 'person.2.fill',
      },
      {
        title: 'Sept 2025',
        heading: 'Official Launch',
        body: 'After testing and refinement, Thriftz launched for the MUJ community with an overwhelming response.',
        accent: '#10B981',
        icon: 'chart.line.uptrend.xyaxis',
      },
      {
        title: 'Oct 2025',
        heading: 'Mini Stores Launch',
        body: 'We introduced Mini Stores—student-run businesses with trusted storefronts, ratings, and better discovery.',
        accent: '#F59E0B',
        icon: 'storefront.fill',
      },
      {
        title: 'Today',
        heading: 'Growing Strong',
        body: 'Thriftz is becoming the go-to platform for campus buying/selling, saving money and reducing waste.',
        accent: colors.tint,
        icon: 'star.fill',
      },
      {
        title: 'Future',
        heading: "What's Next?",
        body: 'We want to expand to more universities and add features like referrals, services marketplace, and smarter recommendations.',
        accent: colors.highlight,
        icon: 'flag.checkered',
      },
    ],
    [colors.highlight, colors.tint]
  );

  const openLink = useCallback(async (url?: string) => {
    if (!url) return;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      showAlert('Cannot open link', url);
      return;
    }
    Linking.openURL(url);
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.background }]} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>About Thriftz</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={[styles.kicker, { color: colors.tint }]}>Meet the Team</Text>
          <Text style={[styles.heroTitle, { color: colors.text }]}>The People Behind Thriftz</Text>
          <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>Passionate individuals working together to revolutionize campus commerce.</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Co-Founders</Text>
          <View style={styles.foundersRow}>
            {founders.map((f) => (
              <View key={f.name} style={[styles.founderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.avatar, { backgroundColor: `${colors.tint}18` }]}>
                  <Text style={styles.avatarText}>{f.avatar}</Text>
                </View>
                <Text style={[styles.founderName, { color: colors.text }]}>{f.name}</Text>
                <Text style={[styles.founderRole, { color: colors.tint }]}>{f.role}</Text>
                <Text style={[styles.founderBio, { color: colors.textSecondary }]}>{f.bio}</Text>

                <View style={styles.socialRow}>
                  <TouchableOpacity
                    style={[styles.socialBtn, { backgroundColor: `${colors.text}0D`, borderColor: colors.border }]}
                    onPress={() => openLink(f.github)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.socialText, { color: colors.text }]}>GitHub</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.socialBtn, { backgroundColor: `${colors.text}0D`, borderColor: colors.border }]}
                    onPress={() => openLink(f.linkedin)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.socialText, { color: colors.text }]}>LinkedIn</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Our Teams</Text>
          <View style={styles.teamsGrid}>
            {teams.map((t) => (
              <View key={t.name} style={[styles.teamCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.teamIcon, { backgroundColor: t.bg }]}>
                  <IconSymbol name={t.icon as any} size={18} color={t.tint} />
                </View>
                <Text style={[styles.teamName, { color: colors.text }]}>{t.name}</Text>
                <Text style={[styles.teamDesc, { color: colors.textSecondary }]}>{t.description}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.joinCard, { backgroundColor: colors.tint }]}
            >
            <Text style={styles.joinTitle}>Join Our Team</Text>
            <Text style={styles.joinDesc}>We’re always looking for talented people to join our mission.</Text>
            <TouchableOpacity
              style={[styles.joinBtn, { backgroundColor: isDark ? '#FFFFFF' : '#FFFFFF' }]}
              activeOpacity={0.85}
              onPress={() => showAlert('Join Thriftz', 'We will add openings here soon!')}
            >
              <Text style={[styles.joinBtnText, { color: colors.tint }]}>View Openings</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Timeline</Text>
          <View style={styles.timelineWrap}>
            {timeline.map((it) => (
              <View key={it.title} style={[styles.timelineCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.timelineHeader}>
                  <View style={[styles.timelineDot, { backgroundColor: `${it.accent}20`, borderColor: `${it.accent}55` }]}>
                    <IconSymbol name={it.icon as any} size={16} color={it.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.timelineTitle, { color: colors.text }]}>{it.title}</Text>
                    <Text style={[styles.timelineHeading, { color: colors.text }]}>{it.heading}</Text>
                  </View>
                </View>
                <Text style={[styles.timelineBody, { color: colors.textSecondary }]}>{it.body}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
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
  headerTitle: { fontSize: 16, fontWeight: '900', flex: 1, textAlign: 'center' },
  headerPlaceholder: { width: 40 },
  content: { padding: 16, gap: 14 },

  hero: { gap: 8, paddingTop: 6 },
  kicker: { fontSize: 12, fontWeight: '900' },
  heroTitle: { fontSize: 22, fontWeight: '900' },
  heroSubtitle: { fontSize: 13, lineHeight: 18 },

  section: { marginTop: 8, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '900' },

  foundersRow: { flexDirection: 'row', gap: 12 },
  founderCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#111827', fontSize: 18, fontWeight: '900' },
  founderName: { fontSize: 14, fontWeight: '900' },
  founderRole: { fontSize: 12, fontWeight: '800' },
  founderBio: { fontSize: 12, lineHeight: 17 },
  socialRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  socialBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialText: { fontSize: 12, fontWeight: '900' },

  teamsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  teamCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  teamIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamName: { fontSize: 14, fontWeight: '900' },
  teamDesc: { fontSize: 12, lineHeight: 16 },

  joinCard: { borderRadius: 18, padding: 16, gap: 10 },
  joinTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  joinDesc: { color: 'rgba(255,255,255,0.9)', fontSize: 12, lineHeight: 16 },
  joinBtn: { height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  joinBtnText: { fontSize: 12, fontWeight: '900' },

  timelineWrap: { gap: 12 },
  timelineCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  timelineHeader: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  timelineDot: {
    width: 42,
    height: 42,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineTitle: { fontSize: 12, fontWeight: '800' },
  timelineHeading: { fontSize: 14, fontWeight: '900', marginTop: 2 },
  timelineBody: { fontSize: 12, lineHeight: 17 },
});
