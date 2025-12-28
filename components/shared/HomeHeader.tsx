import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';

type HomeHeaderProps = {
  onSearchPress?: () => void;
  searchPlaceholder?: string;
};

export function HomeHeader({ onSearchPress, searchPlaceholder = 'Search keywords..' }: HomeHeaderProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <Pressable style={styles.profileChip} onPress={() => router.push('/profile')}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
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
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 10,
    paddingHorizontal: 16,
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
  },
});
