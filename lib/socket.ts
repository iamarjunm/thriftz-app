import Constants from 'expo-constants';
import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;
let lastToken: string | null = null;
let lastUrl: string | null = null;
let inFlight: Promise<Socket> | null = null;

function socketBaseUrl() {
  const apiUrl = Constants.expoConfig?.extra?.apiUrl;
  if (!apiUrl || typeof apiUrl !== 'string') return null;
  // API URL is typically like https://mujthriftz.in/api. Socket.IO lives on the same origin.
  return apiUrl.replace(/\/api\/?$/, '');
}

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
    }

    socket = io(url, {
      transports: ['websocket', 'polling'], // Add polling as fallback
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 3, // Reduced attempts
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000, // Reduced timeout for faster feedback
      forceNew: true, // Force new connection
    });

    // Add connection event listeners for debugging
    socket.on('connect', () => {
      console.log('Socket connected successfully');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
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
  
  // Wait a bit to see if connection establishes
  inFlight = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      inFlight = null;
      reject(new Error('Socket connection timeout'));
    }, 5000);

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
}
