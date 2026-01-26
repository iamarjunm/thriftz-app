import { IconSymbol } from "@/components/ui/icon-symbol";
import { useTheme } from "@/contexts/ThemeContext";
import { useProductBySlug } from "@/hooks/useProductListings";
import { auth } from "@/lib/firebase";
import { getImageUrl, getUserProfile, sanityClient } from "@/lib/sanity";
import { getAuthedSocket } from "@/lib/socket";
import { useFocusEffect } from "@react-navigation/native";
import Constants from "expo-constants";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";
import type { Socket } from "socket.io-client";

type Conversation = {
  _id: string;
  participants: string[];
  productId?: string;
  requestId?: string;
  type?: string;
  otherUser?: {
    userId: string;
    fullName?: string;
    profileImage?: string;
  };
};

type Message = {
  _id: string;
  conversationId?: string;
  senderId: string;
  receiverId: string;
  message: string;
  timestamp: string;
  tempId?: string;
  status?: string;
};

function apiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== "string") return null;
  return url.replace(/\/$/, "");
}

async function authHeader() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export default function ChatThreadScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [otherProfile, setOtherProfile] = useState<{
    fullName?: string;
    profileImage?: string;
  }>({});
  const [productMeta, setProductMeta] = useState<{
    title?: string;
    imageUrl?: string;
  }>({});

  const listRef = useRef<FlatList<Message> | null>(null);
  const lastMsgIdRef = useRef<string | null>(null);
  const socketInstanceRef = useRef<Socket | null>(null);
  const connectionAttemptsRef = useRef(0);
  const lastConnectionFailureRef = useRef<number>(0);

  const uid = auth.currentUser?.uid ? String(auth.currentUser.uid) : "";

  const otherUserId = useMemo(() => {
    const parts = conversation?.participants || [];
    return parts.find((p) => p !== uid) || "";
  }, [conversation?.participants, uid]);

  // Get other user info from conversation or fallback to ID
  const otherUserInfo = useMemo(() => {
    if (
      conversation?.otherUser &&
      conversation.otherUser.userId === otherUserId
    ) {
      return conversation.otherUser;
    }
    return {
      userId: otherUserId,
      fullName: undefined,
      profileImage: undefined,
    };
  }, [conversation?.otherUser, otherUserId]);

  // Fetch product data if productId exists
  const { product: productData } = useProductBySlug(
    conversation?.productId || "",
  );

  // Load other user's profile (name + avatar)
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!otherUserId) return;
      try {
        const profile = await getUserProfile(otherUserId);
        if (!cancelled && profile) {
          setOtherProfile({
            fullName: profile.fullName,
            profileImage: profile.profileImageUrl,
          });
        }
      } catch (err) {
        console.log("Profile fetch failed", err);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [otherUserId]);

  // Load product meta (title + first image) when we have an id/slug
  useEffect(() => {
    let cancelled = false;
    const loadProduct = async () => {
      const idOrSlug = conversation?.productId;
      if (!idOrSlug) return;
      try {
        const data = await sanityClient.fetch(
          `*[_type == "productListing" && (_id == $idOrSlug || slug.current == $idOrSlug)][0]{
            title,
            "imageUrl": images[0].asset->url
          }`,
          { idOrSlug },
        );
        if (!cancelled && data) {
          setProductMeta({ title: data.title, imageUrl: data.imageUrl });
        }
      } catch (err) {
        console.log("Product meta fetch failed", err);
      }
    };
    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [conversation?.productId]);

  const fetchConversation = useCallback(async () => {
    if (!conversationId) {
      throw new Error("Conversation ID is missing");
    }

    // Reset connection attempts for new conversation or after 2 minutes
    const now = Date.now();
    if (
      lastConnectionFailureRef.current === 0 ||
      now - lastConnectionFailureRef.current > 120000
    ) {
      connectionAttemptsRef.current = 0;
      lastConnectionFailureRef.current = 0;
    }

    const base = apiBaseUrl();
    if (!base) {
      throw new Error("API URL is missing");
    }
    const headers = await authHeader();
    const convRes = await fetch(
      `${base}/conversations/${encodeURIComponent(String(conversationId))}`,
      {
        headers,
      },
    );
    const convJson = await convRes.json().catch(() => null);
    if (!convRes.ok) {
      throw new Error(convJson?.error || "Failed to load conversation");
    }
    setConversation(convJson);
  }, [conversationId]);

  const loadMessagesViaHTTP = useCallback(async (): Promise<Message[]> => {
    const base = apiBaseUrl();
    if (!base) throw new Error("API URL not configured");
    const headers = await authHeader();
    const res = await fetch(
      `${base}/conversations/${encodeURIComponent(String(conversationId))}/messages`,
      {
        headers,
      },
    );
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.error || "Failed to load messages");
    return Array.isArray(json) ? json : [];
  }, [conversationId]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // First, fetch conversation details
      await fetchConversation();

      const user = auth.currentUser;
      if (!user?.uid) throw new Error("Not authenticated");

      // Try socket first, fallback to HTTP
      let initial: Message[] = [];

      try {
        // Check retry budget before opening a socket to avoid noisy log spam
        const now = Date.now();
        const timeSinceLastFailure = now - lastConnectionFailureRef.current;
        const shouldRetrySocket =
          connectionAttemptsRef.current < 2 || timeSinceLastFailure > 60000; // 2 attempts max, 1 minute cooldown

        if (!shouldRetrySocket) {
          initial = await loadMessagesViaHTTP();
          return;
        }

        const token = await user.getIdToken();
        const s = await getAuthedSocket(token);
        if (!s) throw new Error("Socket unavailable");
        socketInstanceRef.current = s;

        // Wait for socket to be connected (slightly longer timeout to reduce false fallbacks)
        const waitForConnect = async (timeoutMs: number) => {
          if (s.connected) return;
          await new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(
              () => reject(new Error("Socket connection timeout")),
              timeoutMs,
            );
            const cleanup = () => {
              clearTimeout(timeout);
              s.off("connect", onConnect);
              s.off("connect_error", onError);
            };
            const onConnect = () => {
              cleanup();
              resolve();
            };
            const onError = (err: any) => {
              cleanup();
              reject(err);
            };
            s.once("connect", onConnect);
            s.once("connect_error", onError);
          });
        };

        const attemptJoin = async (timeoutMs: number, attempts: number) => {
          let lastErr: any = null;
          for (let i = 0; i < Math.max(1, attempts); i++) {
            try {
              await new Promise<void>((resolve, reject) => {
                const timeout = setTimeout(
                  () => reject(new Error("Join conversation timeout")),
                  timeoutMs,
                );
                console.log("Joining conversation via socket", {
                  conversationId,
                  attempt: i + 1,
                });
                s.emit(
                  "join-conversation",
                  { conversationId: String(conversationId) },
                  (ack: any) => {
                    clearTimeout(timeout);
                    console.log("Join conversation ack", {
                      conversationId,
                      attempt: i + 1,
                      ack,
                    });
                    if (ack?.success) return resolve();
                    reject(
                      new Error(ack?.error || "Failed to join conversation"),
                    );
                  },
                );
              });
              return; // success
            } catch (err) {
              console.warn("Join conversation attempt failed", {
                conversationId,
                attempt: i + 1,
                err,
              });
              lastErr = err;
              // small gap before retry to allow server to settle
              await new Promise((r) => setTimeout(r, 250));
            }
          }
          throw lastErr || new Error("Failed to join conversation");
        };

        await waitForConnect(2000);

        let joinFailed = false;
        let joinError: any = null;
        try {
          await attemptJoin(3000, 1);
        } catch (joinErr) {
          joinFailed = true;
          joinError = joinErr;
          connectionAttemptsRef.current++;
          lastConnectionFailureRef.current = Date.now();
        }

        if (joinFailed) {
          // Only show warning on first attempt
          if (connectionAttemptsRef.current === 1) {
            const reason = joinError?.message || joinError || "unknown error";
            console.warn(
              "Socket connection unavailable, using HTTP fallback. Reason:",
              reason,
            );
          }
          initial = await loadMessagesViaHTTP();

          // No background retry for now to avoid noise
        } else {
          // Success - reset connection attempts
          connectionAttemptsRef.current = 0;
          // Load initial messages via socket with timeout
          initial = await new Promise<Message[]>((resolve, reject) => {
            const timeout = setTimeout(
              () => reject(new Error("Get messages timeout")),
              3000,
            );
            s.emit(
              "get-messages",
              { conversationId: String(conversationId), limit: 500 },
              (ack: any) => {
                clearTimeout(timeout);
                if (ack?.success)
                  return resolve(
                    Array.isArray(ack.messages) ? ack.messages : [],
                  );
                reject(new Error(ack?.error || "Failed to load messages"));
              },
            );
          });
        }
      } catch (socketError: any) {
        console.log(
          "Socket failed, falling back to HTTP:",
          socketError?.message,
        );
        // Fallback to HTTP
        socketInstanceRef.current = null;
        initial = await loadMessagesViaHTTP();
      }

      setMessages(initial);
      if (initial.length)
        lastMsgIdRef.current = String(initial[initial.length - 1]._id);

      // mark read best-effort via HTTP (keeps existing backend logic)
      const base = apiBaseUrl();
      if (base && uid) {
        const headers = await authHeader();
        fetch(
          `${base}/conversations/${encodeURIComponent(String(conversationId))}/mark-read`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...headers },
            body: JSON.stringify({ userId: uid }),
          },
        ).catch(() => {});
      }

      setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 80);
    } catch (e: any) {
      console.error("Chat load error:", e);
      Alert.alert("Chat error", e?.message || "Failed to load chat");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, [conversationId, fetchConversation, uid, loadMessagesViaHTTP]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      const s = socketInstanceRef.current;
      if (!s || !conversationId) return;

      const onReceive = (msg: Message) => {
        if (!msg || String(msg.conversationId) !== String(conversationId))
          return;

        setMessages((prev) => {
          // Replace optimistic temp message if matching
          if (msg.tempId) {
            const idx = prev.findIndex((m) => m._id === msg.tempId);
            if (idx >= 0) {
              const copy = prev.slice();
              copy[idx] = { ...msg, _id: String(msg._id) };
              return copy;
            }
          }
          // De-dupe by _id
          if (prev.some((m) => String(m._id) === String(msg._id))) return prev;
          return [...prev, msg];
        });

        lastMsgIdRef.current = String(msg._id);
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
      };

      s.on("receive-message", onReceive);

      return () => {
        s.off("receive-message", onReceive);
      };
    }, [conversationId]),
  );

  const send = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!conversationId) return;
    if (!uid) {
      Alert.alert("Sign in required", "Please sign in to send messages.");
      return;
    }
    if (!otherUserId) {
      Alert.alert("Error", "Could not determine the other participant.");
      return;
    }

    setSending(true);
    try {
      const user = auth.currentUser;
      if (!user?.uid) throw new Error("Not authenticated");
      const token = await user.getIdToken();
      const s = await getAuthedSocket(token);
      socketInstanceRef.current = s;

      const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const optimistic: Message = {
        _id: tempId,
        senderId: uid,
        receiverId: otherUserId,
        message: trimmed,
        timestamp: new Date().toISOString(),
        status: "sending",
      };
      setMessages((prev) => [...prev, optimistic]);
      setText("");
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 30);

      s.emit(
        "send-message",
        {
          id: tempId,
          tempId,
          conversationId: String(conversationId),
          senderId: uid,
          receiverId: otherUserId,
          message: trimmed,
          type: conversation?.type || "product",
          productId: conversation?.productId,
          requestId: conversation?.requestId,
        },
        (ack: any) => {
          if (!ack?.success) {
            setMessages((prev) =>
              prev.map((m) =>
                m._id === tempId ? { ...m, status: "error" } : m,
              ),
            );
          }
        },
      );
    } catch (e: any) {
      Alert.alert("Send failed", e?.message || "Please try again");
    } finally {
      setSending(false);
    }
  }, [
    conversation?.productId,
    conversation?.requestId,
    conversation?.type,
    conversationId,
    otherUserId,
    text,
    uid,
  ]);

  const bottomPad = Math.max(insets.bottom, 12);

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading conversation...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          {(() => {
            const headerImage = productData?.images?.[0]
              ? getImageUrl(productData.images[0], 40, 40)
              : productMeta.imageUrl;
            return headerImage ? (
              <Image
                source={{ uri: headerImage }}
                style={styles.productImage}
              />
            ) : (
              <View
                style={[
                  styles.productImagePlaceholder,
                  { backgroundColor: `${colors.tint}20` },
                ]}
              >
                <IconSymbol name="bag.fill" size={16} color={colors.tint} />
              </View>
            );
          })()}
          <View style={styles.headerTextContainer}>
            <Text
              style={[styles.headerTitle, { color: colors.text }]}
              numberOfLines={1}
            >
              {productData?.title || productMeta.title || "Chat"}
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {otherUserInfo.fullName || otherProfile.fullName
                ? `Chat with ${otherUserInfo.fullName || otherProfile.fullName}`
                : otherUserId
                  ? `Chat with User ${otherUserId.slice(0, 8)}...`
                  : "Loading..."}
            </Text>
          </View>
        </View>
        <View style={styles.headerPlaceholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 64 : 0}
      >
        <FlatList
          ref={(r) => {
            // @ts-ignore
            listRef.current = r;
          }}
          data={messages}
          keyExtractor={(m) => m._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPad + 20 },
          ]}
          renderItem={({ item }) => {
            const mine = String(item.senderId) === uid;
            return (
              <View
                style={[
                  styles.bubbleRow,
                  mine ? styles.bubbleRowRight : styles.bubbleRowLeft,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: mine ? colors.tint : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: mine ? "#FFFFFF" : colors.text }}>
                    {item.message}
                  </Text>
                  <Text
                    style={[
                      styles.time,
                      {
                        color: mine
                          ? "rgba(255,255,255,0.8)"
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        <View
          style={[
            styles.composer,
            {
              paddingBottom: bottomPad,
              borderTopColor: colors.border,
              backgroundColor: colors.card,
            },
          ]}
        >
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              {
                borderColor: colors.border,
                backgroundColor: colors.background,
                color: colors.text,
              },
            ]}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              { backgroundColor: colors.tint, opacity: sending ? 0.7 : 1 },
            ]}
            onPress={send}
            disabled={sending}
          >
            <IconSymbol name="paperplane.fill" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, marginTop: 8 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerPlaceholder: { width: 40 },
  listContent: { padding: 14, gap: 10 },
  bubbleRow: { flexDirection: "row" },
  bubbleRowLeft: { justifyContent: "flex-start" },
  bubbleRowRight: { justifyContent: "flex-end" },
  bubble: {
    maxWidth: "80%",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  time: { fontSize: 11, alignSelf: "flex-end" },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  productImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  productImagePlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.1)",
  },
  headerTextContainer: {
    flex: 1,
    gap: 3,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
    textAlign: "left",
    lineHeight: 22,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
});
