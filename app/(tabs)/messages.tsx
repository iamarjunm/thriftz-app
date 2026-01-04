import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { auth } from '@/lib/firebase';
import { getAuthedSocket } from '@/lib/socket';
import { useFocusEffect } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

type ConversationItemType = {
  conversationId: string;
  lastMessage: string;
  lastUpdated: string;
  otherUser: { userId: string; fullName: string; profileImage?: string };
  title: string;
  image?: string;
};

function apiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== 'string') return null;
  return url.replace(/\/$/, '');
}

export default function MessagesScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const socketRef = useRef<any>(null);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(auth.currentUser);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<ConversationItemType[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) =>
      (c.title || '').toLowerCase().includes(q) || (c.otherUser?.fullName || '').toLowerCase().includes(q)
    );
  }, [items, query]);

  const fetchConversations = useCallback(async () => {
    const user = authUser;
    if (!user) {
      setItems([]);
      return;
    }
    const base = apiBaseUrl();
    if (!base) throw new Error('API URL not configured');
    const token = await user.getIdToken();
    const res = await fetch(`${base}/users/${encodeURIComponent(String(user.uid))}/conversations?_noCache=true`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error || 'Failed to load conversations');
    const next = Array.isArray(json) ? json : [];
    setItems((prev) => {
      if (next.length === 0 && prev.length > 0) return prev;
      return next;
    });
  }, [authUser]);

  useEffect(() => {
    if (!authUser) {
      setLoading(false);
      setItems([]);
      return;
    }
    setLoading(true);
    fetchConversations()
      .catch((e: any) => Alert.alert('Messages', e?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, [fetchConversations, authUser]);

  useFocusEffect(
    useCallback(() => {
      // Refresh immediately when tab gains focus
      fetchConversations().catch(() => {});

      const u = auth.currentUser;
      let mounted = true;

      (async () => {
        if (!u?.uid) return;
        const token = await u.getIdToken();
        const s = await getAuthedSocket(token);
        if (!mounted) return;
        socketRef.current = s;

        const onConversationUpdated = () => {
          fetchConversations().catch(() => {});
        };
        s.on('conversation-updated', onConversationUpdated);

        // If server emits message-error to user room, ignore here (thread handles it)

        return () => {
          s.off('conversation-updated', onConversationUpdated);
        };
      })().catch(() => {});

      return () => {
        mounted = false;
        const s = socketRef.current;
        if (s) {
          s.off('conversation-updated');
        }
      };
    }, [fetchConversations])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchConversations().catch(() => {});
    setRefreshing(false);
  }, [fetchConversations]);
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>Messages</ThemedText>
        <TouchableOpacity style={[styles.composeButton, { backgroundColor: `${colors.tint}20` }]}>
          <IconSymbol size={24} name="square.and.pencil" color={colors.tint} />
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <IconSymbol size={20} name="magnifyingglass" color={colors.textSecondary} />
        <TextInput 
          placeholder="Search conversations..."
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.text }]}
          value={query}
          onChangeText={setQuery}
        />
      </ThemedView>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <ScrollView
          style={styles.conversationsList}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} colors={[colors.tint]} />}
        >
          {!authUser ? (
            <View style={styles.emptyState}>
              <IconSymbol size={80} name="message.fill" color={colors.tint} />
              <ThemedText type="subtitle" style={[styles.emptyTitle, { color: colors.text }]}>Sign in to chat</ThemedText>
              <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                Messages are available after signing in.
              </ThemedText>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol size={80} name="message.fill" color={colors.tint} />
              <ThemedText type="subtitle" style={[styles.emptyTitle, { color: colors.text }]}>No Messages Yet</ThemedText>
              <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                Start a conversation from a listing.
              </ThemedText>
            </View>
          ) : (
            filtered.map((c) => (
              <TouchableOpacity
                key={c.conversationId}
                style={[styles.conversationItem, { borderBottomColor: colors.border }]}
                onPress={() =>
                  router.push({
                    pathname: '/chat/[conversationId]',
                    params: { conversationId: c.conversationId },
                  })
                }
              >
                <View style={styles.avatarContainer}>
                  <IconSymbol size={40} name="person.circle.fill" color={colors.tint} />
                </View>
                <View style={styles.conversationContent}>
                  <View style={styles.conversationHeader}>
                    <ThemedText type="defaultSemiBold">{c.otherUser?.fullName || 'User'}</ThemedText>
                    <ThemedText style={[styles.timeText, { color: colors.textSecondary }]}>
                      {c.lastUpdated ? new Date(c.lastUpdated).toLocaleDateString() : ''}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.messagePreview, { color: colors.textSecondary }]} numberOfLines={1}>
                    {c.lastMessage || c.title || 'Conversation'}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 80,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'transparent',
  },
  title: {
    marginBottom: 0,
  },
  composeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  conversationsList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    marginTop: 16,
  },
  emptyText: {
    textAlign: 'center',
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
  },
  avatarContainer: {
    position: 'relative',
  },
  conversationContent: {
    flex: 1,
    gap: 4,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
  },
  messagePreview: {
    fontSize: 14,
  },
});
