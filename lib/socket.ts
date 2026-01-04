import Constants from 'expo-constants';
import { io, type Socket } from 'socket.io-client';

let socket: Socket | null = null;
let lastToken: string | null = null;
let lastUrl: string | null = null;

function socketBaseUrl() {
  const apiUrl = Constants.expoConfig?.extra?.apiUrl;
  if (!apiUrl || typeof apiUrl !== 'string') return null;
  // API URL is typically like https://mujthriftz.in/api. Socket.IO lives on the same origin.
  return apiUrl.replace(/\/api\/?$/, '');
}

export async function getAuthedSocket(token: string) {
  const url = socketBaseUrl();
  if (!url) throw new Error('Socket URL not configured');

  const shouldRecreate = !socket || lastToken !== token || lastUrl !== url;
  if (shouldRecreate) {
    if (socket) {
      socket.disconnect();
    }

    socket = io(url, {
      transports: ['websocket'],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 4000,
      timeout: 20000,
    });

    lastToken = token;
    lastUrl = url;
  } else {
    // Ensure auth is updated (in case server checks it on reconnect)
    socket.auth = { token };
    if (!socket.connected) socket.connect();
  }

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    lastToken = null;
    lastUrl = null;
  }
}
