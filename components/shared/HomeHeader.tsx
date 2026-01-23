import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import DecryptedText from '@/components/ui/DecryptedText';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useUnreadMessages } from '@/contexts/UnreadMessagesContext';
import { getUserProfile } from '@/lib/sanity';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';

// Premium Brand Theme
const BRAND_THEME = {
  primary: '#2B0A3D',      // Deep royal purple
  secondary: '#B98EFF',    // Soft lavender
  accent: '#7C3AED',       // Medium purple
  background: '#FFFFFF',   // White base
  graphite: '#2D3748',      // Warm graphite
  glassWhite: 'rgba(255, 255, 255, 0.8)',
  glassBorder: 'rgba(255, 255, 255, 0.3)',
  shadow: 'rgba(43, 10, 61, 0.1)',
  shadowHigh: 'rgba(43, 10, 61, 0.2)',
  glow: 'rgba(185, 142, 255, 0.3)',
};

type HomeHeaderProps = {
  onSearchPress?: () => void;
  searchPlaceholder?: string;
};

export function HomeHeader({ onSearchPress, searchPlaceholder = 'Search keywords..' }: HomeHeaderProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { totalUnread } = useUnreadMessages();
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);

  // Time-based greeting function
  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    let mounted = true;
    if (!user?.uid) {
      setProfileImageUrl(null);
      return;
    }
    getUserProfile(String(user.uid))
      .then((p: any) => {
        if (!mounted) return;
        setProfileImageUrl(p?.profileImageUrl ? String(p.profileImageUrl) : null);
      })
      .catch(() => {
        if (!mounted) return;
        setProfileImageUrl(null);
      });
    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  return (
    <View style={styles.container}>
      {/* Glassmorphism Header */}
      <View style={styles.glassmorphismHeader}>
        <Pressable style={styles.profileChip} onPress={() => router.push('/profile')}>
          <View style={styles.avatarContainer}>
            {profileImageUrl ? (
              <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <IconSymbol name="person.fill" size={22} color={BRAND_THEME.primary} />
              </View>
            )}
          </View>
          <View style={styles.profileText}>
            <DecryptedText
              text={`${getTimeBasedGreeting()}, ${user?.displayName || 'there'}`}
              speed={80}
              maxIterations={15}
              characters="@#$%&*!?ABCD1234"
              sequential={true}
              useOriginalCharsOnly={false}
              textStyle={styles.greetingTitle}
            />
            <ThemedText style={styles.greetingSubtitle} numberOfLines={1}>
              Let's explore campus treasures
            </ThemedText>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <TouchableOpacity 
            activeOpacity={0.8} 
            style={styles.headerIconBtn}
            onPress={() => router.push('/search')}
          >
            <IconSymbol name="magnifyingglass" size={20} color={BRAND_THEME.graphite} />
          </TouchableOpacity>
          <TouchableOpacity 
            activeOpacity={0.8} 
            style={styles.headerIconBtn}
            onPress={() => router.push('/wishlist')}
          >
            <IconSymbol name="heart" size={20} color={BRAND_THEME.graphite} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Premium Search Bar with Glassmorphism */}
      <View style={styles.searchContainer}>
        <TouchableOpacity 
          activeOpacity={0.8} 
          style={styles.searchBar}
          onPress={onSearchPress || (() => router.push('/search'))}
        >
          <IconSymbol name="magnifyingglass" size={20} color={BRAND_THEME.graphite} />
          <ThemedText style={styles.searchPlaceholder}>
            {searchPlaceholder}
          </ThemedText>
        </TouchableOpacity>

        {/* Chat Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.chatBtn}
          onPress={() => router.push('/messages')}
        >
          <IconSymbol name="message.fill" size={20} color={BRAND_THEME.graphite} />
          {totalUnread > 0 && (
            <View style={styles.chatBadge}>
              <ThemedText style={styles.chatBadgeText}>
                {totalUnread > 99 ? '99+' : String(totalUnread)}
              </ThemedText>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: BRAND_THEME.background,
  },
  glassmorphismHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  avatarContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BRAND_THEME.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    marginLeft: 14,
    flex: 1,
  },
  greetingTitle: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Inter',
    color: BRAND_THEME.primary,
    letterSpacing: -0.3,
    lineHeight: 28,
  },
  greetingSubtitle: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'Inter',
    color: BRAND_THEME.graphite,
    lineHeight: 20,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BRAND_THEME.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 30,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    gap: 12,
    shadowColor: BRAND_THEME.shadowHigh,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  searchPlaceholder: {
    fontSize: 16,
    flex: 1,
    fontFamily: 'Inter',
    fontWeight: '500',
    color: BRAND_THEME.graphite,
    lineHeight: 22,
  },
  chatBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: BRAND_THEME.glassWhite,
    borderWidth: 1,
    borderColor: BRAND_THEME.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: BRAND_THEME.shadowHigh,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  chatBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: BRAND_THEME.primary,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBadgeText: {
    color: BRAND_THEME.background,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Inter',
    lineHeight: 14,
  },
});
