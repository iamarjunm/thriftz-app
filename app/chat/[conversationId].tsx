import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { auth } from '@/lib/firebase';
import { getAuthedSocket } from '@/lib/socket';
import { useFocusEffect } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type Conversation = {
  _id: string;
  participants: string[];
  productId?: string;
  requestId?: string;
  type?: string;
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
  if (!url || typeof url !== 'string') return null;
  return url.replace(/\/$/, '');
}

async function authHeader() {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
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
  const [text, setText] = useState('');

  const listRef = useRef<FlatList<Message> | null>(null);
  const lastMsgIdRef = useRef<string | null>(null);
  const socketInstanceRef = useRef<any>(null);

  const uid = auth.currentUser?.uid ? String(auth.currentUser.uid) : '';

  const otherUserId = useMemo(() => {
    const parts = conversation?.participants || [];
    return parts.find((p) => p !== uid) || '';
  }, [conversation?.participants, uid]);

  const fetchConversation = useCallback(async () => {
    if (!conversationId) return;
    const base = apiBaseUrl();
    if (!base) {
      Alert.alert('Configuration error', 'API URL is missing');
      return;
    }
    try {
      const headers = await authHeader();
      const convRes = await fetch(`${base}/conversations/${encodeURIComponent(String(conversationId))}`, {
        headers,
      });
      const convJson = await convRes.json().catch(() => null);
      if (!convRes.ok) throw new Error(convJson?.error || 'Failed to load conversation');
      setConversation(convJson);
    } catch (e: any) {
      Alert.alert('Chat error', e?.message || 'Failed to load chat');
    }
  }, [conversationId]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      await fetchConversation();

      const user = auth.currentUser;
      if (!user?.uid) throw new Error('Not authenticated');
      const token = await user.getIdToken();
      const s = await getAuthedSocket(token);
      socketInstanceRef.current = s;

      // Join conversation room
      await new Promise<void>((resolve, reject) => {
        s.emit('join-conversation', { conversationId: String(conversationId) }, (ack: any) => {
          if (ack?.success) return resolve();
          reject(new Error(ack?.error || 'Failed to join conversation'));
        });
      });

      // Load initial messages via socket
      const initial = await new Promise<Message[]>((resolve, reject) => {
        s.emit('get-messages', { conversationId: String(conversationId), limit: 500 }, (ack: any) => {
          if (ack?.success) return resolve(Array.isArray(ack.messages) ? ack.messages : []);
          reject(new Error(ack?.error || 'Failed to load messages'));
        });
      });
      setMessages(initial);
      if (initial.length) lastMsgIdRef.current = String(initial[initial.length - 1]._id);

      // mark read best-effort via HTTP (keeps existing backend logic)
      const base = apiBaseUrl();
      if (base && uid) {
        const headers = await authHeader();
        fetch(`${base}/conversations/${encodeURIComponent(String(conversationId))}/mark-read`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify({ userId: uid }),
        }).catch(() => {});
      }

      setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 80);
    } catch (e: any) {
      Alert.alert('Chat error', e?.message || 'Failed to load chat');
    } finally {
      setLoading(false);
    }
  }, [conversationId, fetchConversation, uid]);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      const s = socketInstanceRef.current;
      if (!s || !conversationId) return;

      const onReceive = (msg: Message) => {
        if (!msg || String(msg.conversationId) !== String(conversationId)) return;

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

      s.on('receive-message', onReceive);

      return () => {
        s.off('receive-message', onReceive);
      };
    }, [conversationId])
  );

  const send = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!conversationId) return;
    if (!uid) {
      Alert.alert('Sign in required', 'Please sign in to send messages.');
      return;
    }
    if (!otherUserId) {
      Alert.alert('Error', 'Could not determine the other participant.');
      return;
    }

    setSending(true);
    try {
      const user = auth.currentUser;
      if (!user?.uid) throw new Error('Not authenticated');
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
        status: 'sending',
      };
      setMessages((prev) => [...prev, optimistic]);
      setText('');
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 30);

      s.emit(
        'send-message',
        {
          id: tempId,
          tempId,
          conversationId: String(conversationId),
          senderId: uid,
          receiverId: otherUserId,
          message: trimmed,
          type: conversation?.type || 'product',
          productId: conversation?.productId,
          requestId: conversation?.requestId,
        },
        (ack: any) => {
          if (!ack?.success) {
            setMessages((prev) => prev.map((m) => (m._id === tempId ? { ...m, status: 'error' } : m)));
          }
        }
      );
    } catch (e: any) {
      Alert.alert('Send failed', e?.message || 'Please try again');
    } finally {
      setSending(false);
    }
  }, [conversation?.productId, conversation?.requestId, conversation?.type, conversationId, otherUserId, text, uid]);

  const bottomPad = Math.max(insets.bottom, 12);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.background }]}
          onPress={() => router.back()}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {otherUserId || 'Chat'}
        </Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <FlatList
          ref={(r) => {
            // @ts-ignore
            listRef.current = r;
          }}
          data={messages}
          keyExtractor={(m) => m._id}
          contentContainerStyle={[styles.listContent, { paddingBottom: 14 }]}
          renderItem={({ item }) => {
            const mine = String(item.senderId) === uid;
            return (
              <View style={[styles.bubbleRow, mine ? styles.bubbleRowRight : styles.bubbleRowLeft]}>
                <View
                  style={[
                    styles.bubble,
                    {
                      backgroundColor: mine ? colors.tint : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: mine ? '#FFFFFF' : colors.text }}>{item.message}</Text>
                  <Text style={[styles.time, { color: mine ? 'rgba(255,255,255,0.8)' : colors.textSecondary }]}>
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        <View style={[styles.composer, { paddingBottom: bottomPad, borderTopColor: colors.border, backgroundColor: colors.card }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: colors.tint, opacity: sending ? 0.7 : 1 }]}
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  listContent: { padding: 14, gap: 10 },
  bubbleRow: { flexDirection: 'row' },
  bubbleRowLeft: { justifyContent: 'flex-start' },
  bubbleRowRight: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '80%',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  time: { fontSize: 11, alignSelf: 'flex-end' },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
  },
});
