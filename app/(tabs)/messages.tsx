import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useUnreadMessages } from "@/contexts/UnreadMessagesContext";
import { auth } from "@/lib/firebase";
import { getAuthedSocket, joinUserRoom } from "@/lib/socket";
import { useFocusEffect } from "@react-navigation/native";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, RefreshControl, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

type ConversationItemType = {
  conversationId: string;
  lastMessage: string;
  lastUpdated: string;
  otherUser: { userId: string; fullName: string; profileImage?: string };
  title: string;
  image?: string;
  unreadCount?: number;
  isRead?: boolean;
};

function apiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== "string") return null;
  return url.replace(/\/$/, "");
}

// Format time to relative (e.g., "2 hours ago", "Yesterday", "Jan 15")
function formatTime(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function MessagesScreen() {
  const { alert: showAlert } = useCustomshowAlert();
  const { colors } = useTheme();
  const router = useRouter();
  const { totalUnread, refresh: refreshUnread } = useUnreadMessages();

  const socketRef = useRef<any>(null);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(
    auth.currentUser,
  );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<ConversationItemType[]>([]);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.otherUser?.fullName || "").toLowerCase().includes(q),
    );
  }, [items, query]);

  const fetchConversations = useCallback(async () => {
    const user = authUser;
    if (!user) {
      setItems([]);
      return;
    }
    const base = apiBaseUrl();
    if (!base) throw new Error("API URL not configured");
    const token = await user.getIdToken();

    // Fetch conversations
    const res = await fetch(
      `${base}/users/${encodeURIComponent(String(user.uid))}/conversations?_noCache=true`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error || "Failed to load conversations");
    const next = Array.isArray(json) ? json : [];

    // Fetch unread counts
    try {
      const unreadRes = await fetch(
        `${base}/users/${encodeURIComponent(String(user.uid))}/unread-count`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const unreadJson = await unreadRes.json().catch(() => null);
      if (unreadRes.ok && unreadJson?.conversations) {
        setUnreadCounts(unreadJson.conversations);
      }
    } catch (e) {
      // Ignore unread count errors
    }

    setItems((prev) => {
      if (next.length === 0 && prev.length > 0) return prev;
      return next;
    });

    // Refresh unread count in context
    refreshUnread().catch(() => { });
  }, [authUser, refreshUnread]);

  useEffect(() => {
    if (!authUser) {
      setLoading(false);
      setItems([]);
      return;
    }
    setLoading(true);
    fetchConversations()
      .catch((e: any) =>
        showAlert("Messages", e?.message || "Failed to load"),
      )
      .finally(() => setLoading(false));
  }, [fetchConversations, authUser]);

  useFocusEffect(
    useCallback(() => {
      // Refresh immediately when tab gains focus
      setLoading(true);
      fetchConversations()
        .catch(() => { })
        .finally(() => setLoading(false));

      const u = auth.currentUser;
      let mounted = true;

      (async () => {
        if (!u?.uid) return;
        const token = await u.getIdToken();
        const s = await getAuthedSocket(token);
        if (!mounted || !s) return;
        socketRef.current = s;

        // Join user-specific room to receive conversation updates
        await joinUserRoom(u.uid);

        const onConversationUpdated = () => {
          fetchConversations().catch(() => { });
          refreshUnread().catch(() => { });
        };
        const onNewConversation = () => {
          // Reload immediately when a new conversation is created
          fetchConversations().catch(() => { });
          refreshUnread().catch(() => { });
        };
        s.on("conversation-updated", onConversationUpdated);
        s.on("new-conversation", onNewConversation);

        // If server emits message-error to user room, ignore here (thread handles it)

        return () => {
          s.off("conversation-updated", onConversationUpdated);
          s.off("new-conversation", onNewConversation);
        };
      })().catch(() => { });

      return () => {
        mounted = false;
        const s = socketRef.current;
        if (s) {
          s.off("conversation-updated");
        }
      };
    }, [fetchConversations, refreshUnread]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchConversations().catch(() => { });
    setRefreshing(false);
  }, [fetchConversations]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
          Messages
        </ThemedText>
        <TouchableOpacity
          style={[
            styles.composeButton,
            { backgroundColor: `${colors.tint}20` },
          ]}
        >
          <IconSymbol size={24} name="square.and.pencil" color={colors.tint} />
        </TouchableOpacity>
      </ThemedView>

      <ThemedView
        style={[
          styles.searchContainer,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <IconSymbol
          size={20}
          name="magnifyingglass"
          color={colors.textSecondary}
        />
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.tint}
              colors={[colors.tint]}
            />
          }
        >
          {!authUser ? (
            <View style={styles.emptyState}>
              <IconSymbol size={80} name="message.fill" color={colors.tint} />
              <ThemedText
                type="subtitle"
                style={[styles.emptyTitle, { color: colors.text }]}
              >
                Sign in to chat
              </ThemedText>
              <ThemedText
                style={[styles.emptyText, { color: colors.textSecondary, marginBottom: 20 }]}
              >
                Messages are available after signing in.
              </ThemedText>
              <TouchableOpacity
                style={[styles.signInButton, { backgroundColor: colors.tint }]}
                onPress={() => router.push("/(auth)/login")}
              >
                <ThemedText style={styles.signInButtonText}>Sign In</ThemedText>
              </TouchableOpacity>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol size={80} name="message.fill" color={colors.tint} />
              <ThemedText
                type="subtitle"
                style={[styles.emptyTitle, { color: colors.text }]}
              >
                No Messages Yet
              </ThemedText>
              <ThemedText
                style={[styles.emptyText, { color: colors.textSecondary }]}
              >
                Start a conversation from a listing.
              </ThemedText>
            </View>
          ) : (
            filtered.map((c) => {
              const unreadCount =
                unreadCounts[c.conversationId] || c.unreadCount || 0;
              const hasUnread = unreadCount > 0;

              return (
                <TouchableOpacity
                  key={c.conversationId}
                  style={[
                    styles.conversationItem,
                    {
                      borderBottomColor: colors.border,
                      backgroundColor: hasUnread
                        ? `${colors.tint}05`
                        : "transparent",
                    },
                  ]}
                  onPress={() => {
                    router.push({
                      pathname: "/chat/[conversationId]",
                      params: { conversationId: c.conversationId },
                    });
                    // Refresh unread counts after navigation
                    setTimeout(() => refreshUnread().catch(() => { }), 500);
                  }}
                >
                  <View style={styles.avatarContainer}>
                    {c.otherUser?.profileImage ? (
                      <Image
                        source={{ uri: c.otherUser.profileImage }}
                        style={styles.avatarImage}
                      />
                    ) : (
                      <View
                        style={[
                          styles.avatarPlaceholder,
                          { backgroundColor: `${colors.tint}20` },
                        ]}
                      >
                        <IconSymbol
                          size={24}
                          name="person.fill"
                          color={colors.tint}
                        />
                      </View>
                    )}
                    {hasUnread && (
                      <View
                        style={[
                          styles.unreadBadge,
                          { backgroundColor: colors.tint },
                        ]}
                      >
                        <ThemedText style={styles.unreadBadgeText}>
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </ThemedText>
                      </View>
                    )}
                  </View>
                  <View style={styles.conversationContent}>
                    <View style={styles.conversationHeader}>
                      <ThemedText
                        type="defaultSemiBold"
                        style={[hasUnread && { fontWeight: "700" }]}
                      >
                        {c.otherUser?.fullName || c.title || "User"}
                      </ThemedText>
                      <ThemedText
                        style={[
                          styles.timeText,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {c.lastUpdated ? formatTime(c.lastUpdated) : ""}
                      </ThemedText>
                    </View>
                    <ThemedText
                      style={[
                        styles.messagePreview,
                        {
                          color: hasUnread ? colors.text : colors.textSecondary,
                          fontWeight: hasUnread ? "600" : "400",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {c.lastMessage || c.title || "Conversation"}
                    </ThemedText>
                  </View>
                </TouchableOpacity>
              );
            })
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
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "transparent",
  },
  title: {
    marginBottom: 0,
  },
  composeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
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
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    marginTop: 16,
  },
  emptyText: {
    textAlign: "center",
  },
  conversationItem: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
  },
  avatarContainer: {
    position: "relative",
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: "hidden",
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },
  unreadBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  conversationContent: {
    flex: 1,
    gap: 4,
    marginLeft: 12,
  },
  conversationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timeText: {
    fontSize: 12,
  },
  messagePreview: {
    fontSize: 14,
  },
  signInButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  signInButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
