import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  initializeAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  Auth
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const firebaseConfig = {
  apiKey: Constants.expoConfig?.extra?.firebaseApiKey,
  authDomain: Constants.expoConfig?.extra?.firebaseAuthDomain,
  projectId: Constants.expoConfig?.extra?.firebaseProjectId,
  storageBucket: Constants.expoConfig?.extra?.firebaseStorageBucket,
  messagingSenderId: Constants.expoConfig?.extra?.firebaseMessagingSenderId,
  appId: Constants.expoConfig?.extra?.firebaseAppId,
  measurementId: Constants.expoConfig?.extra?.firebaseMeasurementId,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// For React Native, we'll use AsyncStorage manually since getReactNativePersistence
// is not available in this Firebase version
let auth: Auth;
try {
  // Try to initialize with React Native persistence
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence, // Fallback persistence
  });
} catch (error) {
  // If already initialized, get the existing instance
  auth = getAuth(app);
}

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

export { app, auth, googleProvider };
