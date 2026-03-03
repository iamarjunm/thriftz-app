import Constants from 'expo-constants';
import { io, type Socket } from 'socket.io-client';
import { auth } from './firebase';

let socket: Socket | null = null;
let lastToken: string | null = null;
let lastUrl: string | null = null;
let inFlight: Promise<Socket> | null = null;
let connectionHealthCheck: number | null = null;
let reconnectAttempts = 0;
let authRefreshInFlight: Promise<string | null> | null = null;
const MAX_RECONNECT_ATTEMPTS = 3;

function socketBaseUrl() {
  const apiUrl = Constants.expoConfig?.extra?.apiUrl;
  if (!apiUrl || typeof apiUrl !== 'string') return null;
  // API URL is typically like https://mujthriftz.in/api. Socket.IO lives on the same origin.
  return apiUrl.replace(/\/api\/?$/, '');
}

// Enhanced connection health check
const startHealthCheck = (socketInstance: Socket) => {
  if (connectionHealthCheck) {
    clearInterval(connectionHealthCheck);
  }
  
  connectionHealthCheck = setInterval(() => {
    if (!socketInstance.connected) {
      console.log('Socket health check failed, attempting reconnect');
      if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts++;
        socketInstance.connect();
      } else {
        console.log('Max reconnect attempts reached');
        clearInterval(connectionHealthCheck!);
      }
    } else {
      reconnectAttempts = 0; // Reset on successful connection
    }
  }, 30000); // Check every 30 seconds
};

// Test function to check if socket endpoint is reachable
export async function testSocketEndpoint(): Promise<boolean> {
  const url = socketBaseUrl();
  if (!url) return false;
  
  try {
    console.log('Testing socket endpoint:', url);
    const response = await fetch(`${url}/socket.io/`, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });
    console.log('Socket endpoint test response status:', response.status);
    return response.ok || response.status === 400; // 400 is OK for socket.io
  } catch (error) {
    console.error('Socket endpoint test failed:', error);
    return false;
  }
}

export async function getAuthedSocket(token: string): Promise<Socket> {
  const url = socketBaseUrl();
  if (!url) throw new Error('Socket URL not configured');

  const shouldRecreate = !socket || lastToken !== token || lastUrl !== url;

  // Reuse an already-connected socket
  if (!shouldRecreate && socket?.connected) {
    return socket;
  }

  // Reuse ongoing connection attempt to avoid log spam and duplicate dials
  if (!shouldRecreate && inFlight) {
    return inFlight;
  }

  if (shouldRecreate) {
    console.log('Socket URL:', url);
    console.log('Attempting socket connection...');

    if (socket) {
      socket.disconnect();
      if (connectionHealthCheck) {
        clearInterval(connectionHealthCheck);
      }
    }

    socket = io(url, {
      transports: ['websocket'],
      auth: { token },
      query: { token },
      extraHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnection: true,
      reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 8000, // Reduced timeout for faster feedback
      forceNew: true,
      autoConnect: true,
    });

    // Enhanced connection event listeners
    socket.on('connect', () => {
      console.log('Socket connected successfully');
      reconnectAttempts = 0;
      if (socket) startHealthCheck(socket);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
      const msg = String(error?.message || '').toLowerCase();
      if (msg.includes('invalid') || msg.includes('expired') || msg.includes('authentication')) {
        // One-time forced token refresh before giving up
        if (!authRefreshInFlight) {
          authRefreshInFlight = (async () => {
            try {
              const u = auth.currentUser;
              if (!u) return null;
              return await u.getIdToken(true);
            } catch {
              return null;
            }
          })();

          authRefreshInFlight
            .then((freshToken) => {
              if (!freshToken || !socket) return;
              updateSocketAuthToken(freshToken);
              socket.io.opts.query = {
                ...(socket.io.opts.query || {}),
                token: freshToken,
              };
              if (!socket.connected) {
                socket.connect();
              }
            })
            .finally(() => {
              authRefreshInFlight = null;
            });
          return;
        }

        // Don't keep retrying with a bad token
        socket?.disconnect();
        return;
      }
      reconnectAttempts++;
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, don't reconnect automatically
        socket?.connect();
      }
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log(`Socket reconnected after ${attemptNumber} attempts`);
      reconnectAttempts = 0;
    });

    socket.on('reconnect_error', (error) => {
      console.error('Socket reconnection failed:', error.message);
    });

    lastToken = token;
    lastUrl = url;
  } else {
    // Ensure auth is updated (in case server checks it on reconnect)
    if (socket) {
      socket.auth = { token };
      if (socket.connected) {
        return socket;
      }
      if (inFlight) {
        return inFlight;
      }
      console.log('Socket not connected, attempting to connect...');
      socket.connect();
    }
  }

  if (!socket) throw new Error('Socket failed to initialize');
  
  // Wait a bit to see if connection establishes with better error handling
  inFlight = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      inFlight = null;
      reject(new Error('Socket connection timeout'));
    }, 8000); // Increased timeout for better reliability

    if (socket?.connected) {
      clearTimeout(timeout);
      inFlight = null;
      resolve(socket);
      return;
    }

    const onConnect = () => {
      clearTimeout(timeout);
      inFlight = null;
      socket?.off('connect', onConnect);
      socket?.off('connect_error', onError);
      if (socket) resolve(socket);
    };

    const onError = (error: any) => {
      clearTimeout(timeout);
      inFlight = null;
      socket?.off('connect', onConnect);
      socket?.off('connect_error', onError);
      reject(new Error(`Socket connection failed: ${error.message}`));
    };

    socket?.once('connect', onConnect);
    socket?.once('connect_error', onError);
  });

  return inFlight;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    lastToken = null;
    lastUrl = null;
  }
  if (connectionHealthCheck) {
    clearInterval(connectionHealthCheck);
    connectionHealthCheck = null;
  }
  reconnectAttempts = 0;
}

export function updateSocketAuthToken(token: string) {
  lastToken = token;
  if (socket) {
    socket.auth = { token };
    socket.io.opts.query = {
      ...(socket.io.opts.query || {}),
      token,
    };
    socket.io.opts.extraHeaders = {
      ...(socket.io.opts.extraHeaders || {}),
      Authorization: `Bearer ${token}`,
    };
  }
}

export function reconnectSocketIfNeeded() {
  if (socket && !socket.connected) {
    socket.connect();
  }
}

// Get current socket status
export function getSocketStatus(): { connected: boolean; connecting: boolean } {
  return {
    connected: socket?.connected || false,
    connecting: !!inFlight,
  };
}

// Join user-specific room for receiving conversation updates
export function joinUserRoom(userId: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!socket || !socket.connected) {
      console.warn('Cannot join user room: socket not connected');
      resolve(false);
      return;
    }

    socket.emit('join-user-room', { userId }, (response: any) => {
      if (response?.success) {
        console.log(`Joined user room: user:${userId}`);
        resolve(true);
      } else {
        console.warn('Failed to join user room:', response?.error);
        resolve(false);
      }
    });
  });
}
