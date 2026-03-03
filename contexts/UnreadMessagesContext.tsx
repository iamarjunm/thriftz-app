import { auth } from '@/lib/firebase';
import { getAuthedSocket, reconnectSocketIfNeeded, updateSocketAuthToken, joinUserRoom } from '@/lib/socket';
import Constants from 'expo-constants';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

type UnreadState = {
  totalUnread: number;
  refresh: () => Promise<void>;
};

const UnreadMessagesContext = createContext<UnreadState | undefined>(undefined);

function apiBaseUrl() {
  const url = Constants.expoConfig?.extra?.apiUrl;
  if (!url || typeof url !== 'string') return null;
  return url.replace(/\/$/, '');
}

export function UnreadMessagesProvider({ children }: { children: React.ReactNode }) {
  const socketRef = useRef<any>(null);
  const pollRef = useRef<any>(null);

  const [authUser, setAuthUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [totalUnread, setTotalUnread] = useState(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
    });
    return () => unsub();
  }, []);

  const refresh = useCallback(async () => {
    const u = auth.currentUser;
    if (!u?.uid) {
      setTotalUnread(0);
      return;
    }

    const base = apiBaseUrl();
    if (!base) return;

    const token = await u.getIdToken();
    const res = await fetch(`${base}/users/${encodeURIComponent(String(u.uid))}/unread-count`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return;
    }

    const next = Number(json?.totalUnread || 0);
    setTotalUnread((prev) => (prev === next ? prev : next));
  }, []);

  useEffect(() => {
    let mounted = true;

    const cleanupSocket = () => {
      const s = socketRef.current;
      if (s) {
        s.off('conversation-updated');
      }
      socketRef.current = null;
    };

    const cleanupPoll = () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
      }
      pollRef.current = null;
    };

    cleanupSocket();
    cleanupPoll();

    if (!authUser?.uid) {
      setTotalUnread(0);
      return () => {};
    }

    refresh().catch(() => {});

    pollRef.current = setInterval(() => {
      refresh().catch(() => {});
    }, 20000);

    (async () => {
      try {
        const token = await authUser.getIdToken(true);
        updateSocketAuthToken(token);
        const s = await getAuthedSocket(token);
        if (!mounted) return;
        socketRef.current = s;

        // Join user-specific room to receive conversation updates
        await joinUserRoom(authUser.uid);

        const onConversationUpdated = () => {
          refresh().catch(() => {});
        };

        if (s) {
          s.on('conversation-updated', onConversationUpdated);
        }
      } catch {
        // ignore socket issues; polling will still work
      }
    })();

    return () => {
      mounted = false;
      cleanupSocket();
      cleanupPoll();
    };
  }, [authUser?.uid, refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (state) => {
      if (state !== 'active') return;

      const u = auth.currentUser;
      if (!u?.uid) return;

      try {
        const freshToken = await u.getIdToken(true);
        updateSocketAuthToken(freshToken);
        reconnectSocketIfNeeded();
      } catch {
        // keep unread polling fallback
      }

      refresh().catch(() => {});
    });

    return () => {
      sub.remove();
    };
  }, [refresh]);

  const value = useMemo(() => ({ totalUnread, refresh }), [totalUnread, refresh]);

  return <UnreadMessagesContext.Provider value={value}>{children}</UnreadMessagesContext.Provider>;
}

export function useUnreadMessages() {
  const ctx = useContext(UnreadMessagesContext);
  if (!ctx) throw new Error('useUnreadMessages must be used within an UnreadMessagesProvider');
  return ctx;
}
