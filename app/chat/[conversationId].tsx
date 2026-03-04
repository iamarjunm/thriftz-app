import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCustomAlert } from "@/contexts/CustomAlertContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useProductBySlug } from "@/hooks/useProductListings";
import { auth } from "@/lib/firebase";
import { getImageUrl, getUserProfile, sanityClient } from "@/lib/sanity";
import {
  getAuthedSocket,
  reconnectSocketIfNeeded,
  updateSocketAuthToken,
} from "@/lib/socket";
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
  AppState,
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
  const { alert } = useCustomAlert();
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
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [messageStatuses, setMessageStatuses] = useState<Record<string, string>>({});
  const [paginating, setPaginating] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);

  const listRef = useRef<FlatList<Message> | null>(null);
  const lastMsgIdRef = useRef<string | null>(null);
  const socketInstanceRef = useRef<Socket | null>(null);
  const connectionAttemptsRef = useRef(0);
  const lastConnectionFailureRef = useRef<number>(0);
  const typingTimeoutRef = useRef<number | null>(null);
  const messageCacheRef = useRef<Map<string, Message[]>>(new Map());
  const retryQueueRef = useRef<Array<{ message: Message; attempt: number }>>([]);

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

  // Optimized socket connection with better error handling
  const connectSocket = useCallback(async (userToken: string): Promise<Socket | null> => {
    try {
      const s = await getAuthedSocket(userToken);
      if (!s) throw new Error("Socket unavailable");

      socketInstanceRef.current = s;

      // Faster connection with immediate fallback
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

      const attemptJoin = async (timeoutMs: number) => {
        try {
          await new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(
              () => reject(new Error("Join conversation timeout")),
              timeoutMs,
            );
            s.emit(
              "join-conversation",
              { conversationId: String(conversationId) },
              (ack: any) => {
                clearTimeout(timeout);
                if (ack?.success) return resolve();
                reject(
                  new Error(ack?.error || "Failed to join conversation"),
                );
              },
            );
          });
          return s;
        } catch (err) {
          throw err;
        }
      };

      await waitForConnect(800);
      await attemptJoin(1000);
      return s;
    } catch (error) {
      console.log("Socket connection failed:", error);
      return null;
    }
  }, [conversationId]);

  // Optimized message loading with caching and pagination
  const loadMessagesViaHTTP = useCallback(async (olderThan?: string): Promise<Message[]> => {
    const base = apiBaseUrl();
    if (!base) throw new Error("API URL not configured");
    const headers = await authHeader();

    // Check cache first for initial load
    const cacheKey = String(conversationId);
    if (!olderThan && messageCacheRef.current.has(cacheKey)) {
      return messageCacheRef.current.get(cacheKey)!;
    }

    // Add timeout to HTTP request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    try {
      const url = olderThan
        ? `${base}/conversations/${encodeURIComponent(String(conversationId))}/messages?limit=50&olderThan=${olderThan}`
        : `${base}/conversations/${encodeURIComponent(String(conversationId))}/messages?limit=50`;

      const res = await fetch(url, {
        headers,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || "Failed to load messages");
      const messages = Array.isArray(json) ? json : [];

      // Cache initial load
      if (!olderThan && messages.length > 0) {
        messageCacheRef.current.set(cacheKey, messages);
      }

      return messages;
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error("Request timeout - please try again");
      }
      throw error;
    }
  }, [conversationId]);

  // Fetch conversation data
  const fetchConversation = useCallback(async () => {
    if (!conversationId) return;

    // Reset connection attempts for new conversation or after 1 minute
    const now = Date.now();
    if (
      lastConnectionFailureRef.current === 0 ||
      now - lastConnectionFailureRef.current > 60000
    ) {
      connectionAttemptsRef.current = 0;
      lastConnectionFailureRef.current = 0;
    }

    const base = apiBaseUrl();
    if (!base) {
      throw new Error("API URL is missing");
    }
    const headers = await authHeader();

    // Add timeout to conversation fetch
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    try {
      const convRes = await fetch(
        `${base}/conversations/${encodeURIComponent(String(conversationId))}`,
        {
          headers,
          signal: controller.signal,
        },
      );
      clearTimeout(timeoutId);
      const convJson = await convRes.json().catch(() => null);
      if (!convRes.ok) {
        throw new Error(convJson?.error || "Failed to load conversation");
      }
      setConversation(convJson);
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error("Conversation fetch timeout");
      }
      throw error;
    }
  }, [conversationId]);
  // Mark messages as read (fire and forget)
  const markMessagesAsRead = useCallback(async () => {
    const base = apiBaseUrl();
    if (base && uid && conversationId) {
      try {
        const headers = await authHeader();
        fetch(
          `${base}/conversations/${encodeURIComponent(String(conversationId))}/mark-read`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...headers },
            body: JSON.stringify({ userId: uid }),
          },
        ).catch(() => { }); // Fire and forget
      } catch (error) {
        console.log("Mark as read failed:", error);
      }
    }
  }, [conversationId, uid]);

  // Optimized load function with better error handling and caching
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user?.uid) throw new Error("Not authenticated");

      // Parallel loading: fetch conversation and user token simultaneously
      const [userToken] = await Promise.all([
        user.getIdToken(),
        fetchConversation(),
      ]);

      let initial: Message[] = [];

      // Try socket first with aggressive retry strategy
      const now = Date.now();
      const timeSinceLastFailure = now - lastConnectionFailureRef.current;
      const shouldRetrySocket =
        connectionAttemptsRef.current < 1 || timeSinceLastFailure > 15000;

      if (shouldRetrySocket) {
        const socket = await connectSocket(userToken);
        if (socket) {
          try {
            initial = await new Promise<Message[]>((resolve, reject) => {
              const timeout = setTimeout(
                () => reject(new Error("Get messages timeout")),
                1000,
              );
              socket.emit(
                "get-messages",
                { conversationId: String(conversationId), limit: 50 },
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
          } catch (socketError) {
            console.log("Socket message fetch failed, using HTTP fallback");
            initial = await loadMessagesViaHTTP();
          }
        } else {
          connectionAttemptsRef.current++;
          lastConnectionFailureRef.current = Date.now();
          initial = await loadMessagesViaHTTP();
        }
      } else {
        initial = await loadMessagesViaHTTP();
      }

      setMessages(initial);
      if (initial.length) {
        lastMsgIdRef.current = String(initial[initial.length - 1]._id);
        setHasMoreMessages(initial.length === 50); // If we got exactly 50, there might be more
      }

      // Mark messages as read (fire and forget)
      markMessagesAsRead();

      setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 50);
    } catch (e: any) {
      console.error("Chat load error:", e);
      alert("Chat error", e?.message || "Failed to load chat");
    } finally {
      setLoading(false);
    }
  }, [conversationId, fetchConversation, loadMessagesViaHTTP, connectSocket, markMessagesAsRead]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (state) => {
      if (state !== "active") return;
      try {
        const user = auth.currentUser;
        if (!user?.uid) return;
        const freshToken = await user.getIdToken(true);
        updateSocketAuthToken(freshToken);
        reconnectSocketIfNeeded();
      } catch (err) {
        console.log("AppState token refresh failed", err);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const s = socketInstanceRef.current;
      if (!s || !conversationId) return;

      const onReceive = (msg: Message) => {
        if (!msg || String(msg.conversationId) !== String(conversationId))
          return;

        setMessages((prev) => {
          // 1. Replace optimistic temp message if matching
          if (msg.tempId) {
            const idx = prev.findIndex((m) => m._id === msg.tempId);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = { ...msg, _id: String(msg._id) };
              return copy;
            }
          }

          // 2. Prevent duplicates by _id
          if (prev.some((m) => String(m._id) === String(msg._id))) {
            return prev;
          }

          // 3. Simple append
          return [...prev, msg];
        });

        // Update message status
        setMessageStatuses(prev => ({
          ...prev,
          [String(msg._id)]: msg.status || 'sent'
        }));

        lastMsgIdRef.current = String(msg._id);
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
      };

      const onUserTyping = ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
        if (userId === otherUserId) {
          setOtherUserTyping(isTyping);
        }
      };

      const onMessageError = ({ tempId, error }: { tempId: string; error: string }) => {
        setMessages(prev => prev.map(m =>
          m._id === tempId ? { ...m, status: 'error' } : m
        ));
        setMessageStatuses(prev => ({
          ...prev,
          [tempId]: 'error'
        }));
      };

      s.on("receive-message", onReceive);
      s.on("user-typing", onUserTyping);
      s.on("message-error", onMessageError);

      return () => {
        s.off("receive-message", onReceive);
        s.off("user-typing", onUserTyping);
        s.off("message-error", onMessageError);
      };
    }, [conversationId, otherUserId]),
  );

  // Optimized send function with typing indicators and retry mechanism
  const send = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!conversationId) return;
    if (!uid) {
      alert("Sign in required", "Please sign in to send messages.");
      return;
    }
    if (!otherUserId) {
      alert("Error", "Could not determine the other participant.");
      return;
    }

    setSending(true);

    // OPTIMISTIC UI: Create and display message immediately before any network calls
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
    setMessageStatuses(prev => ({ ...prev, [tempId]: 'sending' }));
    setText("");
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 30);

    try {
      const user = auth.currentUser;
      if (!user?.uid) throw new Error("Not authenticated");
      // Use cached token for much faster connection, Firebase SDK handles refresh if expired
      const token = await user.getIdToken();
      const s = await getAuthedSocket(token);
      socketInstanceRef.current = s;

      if (s) {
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
              setMessageStatuses(prev => ({ ...prev, [tempId]: 'error' }));
              // Add to retry queue
              retryQueueRef.current.push({ message: optimistic, attempt: 1 });
            } else {
              setMessageStatuses(prev => ({ ...prev, [tempId]: 'sent' }));
            }
          },
        );
      } else {
        // Fallback to HTTP if socket not available
        try {
          const base = apiBaseUrl();
          if (base) {
            const headers = await authHeader();
            const response = await fetch(`${base}/conversations/${encodeURIComponent(String(conversationId))}/messages`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...headers },
              body: JSON.stringify({
                senderId: uid,
                receiverId: otherUserId,
                message: trimmed,
                type: conversation?.type || "product",
                productId: conversation?.productId,
                requestId: conversation?.requestId,
              })
            });

            if (response.ok) {
              const savedMessage = await response.json();
              setMessageStatuses(prev => ({ ...prev, [tempId]: 'sent' }));
              // Replace temp message with real one
              setMessages(prev => prev.map(m =>
                m._id === tempId ? { ...savedMessage, tempId } : m
              ));
            } else {
              throw new Error('Failed to send message');
            }
          }
        } catch (httpError) {
          setMessageStatuses(prev => ({ ...prev, [tempId]: 'error' }));
          retryQueueRef.current.push({ message: optimistic, attempt: 1 });
        }
      }
    } catch (e: any) {
      alert("Send failed", e?.message || "Please try again");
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

  // Typing indicator handler
  const handleTextInputChange = useCallback((newText: string) => {
    setText(newText);

    const s = socketInstanceRef.current;
    if (s && conversationId && uid) {
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Send typing indicator if not empty
      if (newText.trim() && !isTyping) {
        setIsTyping(true);
        s.emit('typing', {
          conversationId: String(conversationId),
          userId: uid,
          isTyping: true
        });
      }

      // Set timeout to stop typing indicator
      if (newText.trim()) {
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          s.emit('typing', {
            conversationId: String(conversationId),
            userId: uid,
            isTyping: false
          });
        }, 1000);
      } else if (isTyping) {
        setIsTyping(false);
        s.emit('typing', {
          conversationId: String(conversationId),
          userId: uid,
          isTyping: false
        });
      }
    }
  }, [conversationId, uid, isTyping]);

  // Load more messages (pagination)
  const loadMoreMessages = useCallback(async () => {
    if (!hasMoreMessages || paginating || loading) return;

    const oldestMessage = messages[0];
    if (!oldestMessage) return;

    setPaginating(true);
    try {
      const olderMessages = await loadMessagesViaHTTP(oldestMessage._id);
      if (olderMessages.length > 0) {
        setMessages(prev => {
          // Filter out any messages from olderMessages that are already in prev
          const prevIds = new Set(prev.map(m => String(m._id)));
          const uniqueOlder = olderMessages.filter(m => !prevIds.has(String(m._id)));
          return [...uniqueOlder, ...prev];
        });
        setHasMoreMessages(olderMessages.length === 50);
      } else {
        setHasMoreMessages(false);
      }
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setPaginating(false);
    }
  }, [hasMoreMessages, paginating, loading, messages, loadMessagesViaHTTP]);

  // Retry failed messages
  const retryFailedMessages = useCallback(async () => {
    const failedMessages = retryQueueRef.current.filter(item =>
      messageStatuses[item.message._id] === 'error' && item.attempt < 3
    );

    for (const { message, attempt } of failedMessages) {
      try {
        const user = auth.currentUser;
        if (!user?.uid) continue;

        const token = await user.getIdToken();
        const s = await getAuthedSocket(token);

        if (s) {
          await new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('Retry timeout')), 2000);
            s.emit('send-message', {
              id: message._id,
              tempId: message._id,
              conversationId: String(conversationId),
              senderId: message.senderId,
              receiverId: message.receiverId,
              message: message.message,
              type: conversation?.type || 'product',
              productId: conversation?.productId,
              requestId: conversation?.requestId,
            }, (ack: any) => {
              clearTimeout(timeout);
              if (ack?.success) {
                setMessageStatuses(prev => ({ ...prev, [message._id]: 'sent' }));
                resolve();
              } else {
                reject(new Error('Retry failed'));
              }
            });
          });
        }

        // Update attempt count
        const item = retryQueueRef.current.find(item => item.message._id === message._id);
        if (item) item.attempt++;
      } catch (error) {
        console.error('Failed to retry message:', error);
        const item = retryQueueRef.current.find(item => item.message._id === message._id);
        if (item) item.attempt++;
      }
    }
  }, [conversationId, conversation?.type, conversation?.productId, conversation?.requestId, messageStatuses]);

  const bottomPad = Math.max(insets.bottom, 12);

  // Auto-retry failed messages when connection is restored
  useEffect(() => {
    if (socketInstanceRef.current?.connected && retryQueueRef.current.length > 0) {
      retryFailedMessages();
    }
  }, [socketInstanceRef.current?.connected, retryFailedMessages]);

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

      {/* Disclaimer Banner */}
      <View style={[styles.disclaimerBanner, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <IconSymbol name="info.circle.fill" size={16} color={colors.textSecondary} />
        <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
          Chat functionality still under development. Messages will be sent/recieved with a delay.
        </Text>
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
          onEndReached={loadMoreMessages}
          onEndReachedThreshold={0.1}
          ListHeaderComponent={paginating ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color={colors.tint} />
              <Text style={[styles.loadingMoreText, { color: colors.textSecondary }]}>
                Loading more messages...
              </Text>
            </View>
          ) : null}
          renderItem={({ item }) => {
            const mine = String(item.senderId) === uid;
            const status = messageStatuses[item._id] || item.status || 'sent';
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
                  <View style={styles.messageFooter}>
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
                    {mine && (
                      <Text style={[styles.status, { color: "rgba(255,255,255,0.8)" }]}>
                        {status === 'sending' && '⏳'}
                        {status === 'sent' && '✓'}
                        {status === 'delivered' && '✓✓'}
                        {status === 'error' && '⚠️'}
                      </Text>
                    )}
                  </View>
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
            onChangeText={handleTextInputChange}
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
            multiline
            maxLength={1000}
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

        {/* Typing indicator */}
        {otherUserTyping && (
          <View style={[
            styles.typingIndicator,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: bottomPad,
            }
          ]}>
            <View style={styles.typingDots}>
              <View style={[styles.dot, { backgroundColor: colors.tint }]} />
              <View style={[styles.dot, { backgroundColor: colors.tint }]} />
              <View style={[styles.dot, { backgroundColor: colors.tint }]} />
            </View>
            <Text style={[styles.typingText, { color: colors.textSecondary }]}>
              {otherProfile.fullName ? `${otherProfile.fullName} is typing...` : 'Someone is typing...'}
            </Text>
          </View>
        )}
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
  disclaimerBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  disclaimerText: {
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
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
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 2,
  },
  time: { fontSize: 11 },
  status: { fontSize: 10 },
  loadingMore: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    gap: 8,
  },
  loadingMoreText: { fontSize: 12 },
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  typingDots: {
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  typingText: {
    fontSize: 12,
    fontStyle: "italic",
  },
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
