import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useUnreadMessages } from '@/contexts/UnreadMessagesContext';
import { getUserProfile } from '@/lib/sanity';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';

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
      {/* Purple ambient light effect */}
      <View style={styles.ambientLight} />
      
      <View style={styles.topHeader}>
        <Pressable style={styles.profileChip} onPress={() => router.push('/profile')}>
          {profileImageUrl ? (
            <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarFallback, { backgroundColor: colors.background }]}>
              <IconSymbol name="person.fill" size={18} color={colors.text} />
            </View>
          )}
          <View style={styles.profileText}>
            <ThemedText style={styles.greetingTitle} numberOfLines={1}>
              Hi, {user?.displayName || 'there'}
            </ThemedText>
            <ThemedText style={[styles.greetingSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              Let's go shopping
            </ThemedText>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <TouchableOpacity 
            activeOpacity={0.7} 
            style={[styles.headerIconBtn, { backgroundColor: colors.card }]}
            onPress={() => router.push('/search')}
          >
            <IconSymbol name="magnifyingglass" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity 
            activeOpacity={0.7} 
            style={[styles.headerIconBtn, { backgroundColor: colors.card }]}
            onPress={() => router.push('/notifications')}
          >
            <IconSymbol name="bell.fill" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchBarWrap}>
        <TouchableOpacity 
          activeOpacity={0.7} 
          style={[styles.searchBar, { backgroundColor: colors.background }]}
          onPress={onSearchPress || (() => router.push('/search'))}
        >
          <IconSymbol name="magnifyingglass" size={18} color={colors.textSecondary} />
          <ThemedText style={[styles.searchPlaceholder, { color: colors.textSecondary }]}>
            {searchPlaceholder}
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.chatBtn, { backgroundColor: colors.background }]}
          onPress={() => router.push('/messages')}
        >
          <IconSymbol name="message.fill" size={20} color={colors.text} />
          {totalUnread > 0 && (
            <View style={[styles.chatBadge, { backgroundColor: colors.danger, borderColor: colors.background }]}
              >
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
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  ambientLight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderColor: 'rgba(123, 97, 255, 0.15)',
    borderRadius: 12,
    margin: 8,
    pointerEvents: 'none',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(17, 24, 39, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    marginLeft: 12,
    flex: 1,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  greetingSubtitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 30,
    gap: 10,
  },
  searchPlaceholder: {
    fontSize: 14,
    flex: 1,
  },
  chatBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  chatBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  chatBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
  },
});
