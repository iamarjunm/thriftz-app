import { PhoneUpdatePrompt } from "@/components/PhoneUpdatePrompt";
import { auth } from "@/lib/firebase";
import { getUserProfile } from "@/lib/sanity";
import { syncUserProfile } from "@/utils/syncUserProfile";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  User as FirebaseUser,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    name: string,
    email: string,
    password: string,
    collegeId?: string,
    phone?: string,
  ) => Promise<void>;
  signOut: () => Promise<void>;
  signInAnonymously: () => Promise<void>;
  showPhonePrompt: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export let isSigningUpGlobal = false;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPhonePrompt, setShowPhonePrompt] = useState(false);

  useEffect(() => {
    // Listen to Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // If a signup is in progress, do not update state yet.
      // The signUp function will manually handle state updates once Sanity sync is complete.
      if (isSigningUpGlobal) {
        return;
      }

      setUser(firebaseUser);
      setLoading(false);

      // Background sync with Sanity
      if (firebaseUser) {
        try {
          const pendingCollegeId = await AsyncStorage.getItem(
            "pendingCollegeId",
          );

          if (pendingCollegeId) {
            await syncUserProfile(firebaseUser, pendingCollegeId);
            await AsyncStorage.removeItem("pendingCollegeId");
          }
        } catch (error) {
          console.log(
            "Profile sync failed, but user is still authenticated",
          );
        }

        // Check if user has phone number and show prompt if needed (only on first login)
        try {
          const profile = await getUserProfile(firebaseUser.uid);

          // Only show prompt if user doesn't have a phone number
          if (profile && !profile.phone) {
            // Check if we've already shown the prompt for this user (using AsyncStorage)
            const promptShownKey = `phone_prompt_shown_${firebaseUser.uid}`;
            const hasBeenShown = await AsyncStorage.getItem(promptShownKey);

            if (!hasBeenShown) {
              // Show phone prompt after a short delay to allow app to load
              setTimeout(async () => {
                setShowPhonePrompt(true);
                // Mark that we've shown the prompt for this user
                await AsyncStorage.setItem(promptShownKey, "true");
              }, 2000);
            }
          }
        } catch (error) {
          console.log("Failed to check user profile for phone number:", error);
        }
      } else {
        // Reset phone prompt state when user signs out
        setShowPhonePrompt(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      // No need to sync profile here as it's handled by the auth state change listener
      // which will be triggered automatically after successful sign-in
    } catch (error: any) {
      console.error("Error signing in:", error);
      throw new Error(error.message || "Failed to sign in");
    }
  };

  const signUp = async (
    name: string,
    email: string,
    password: string,
    collegeId?: string,
    phone?: string,
  ) => {
    isSigningUpGlobal = true;
    try {
      console.log("Starting signup:", { name, email, collegeId });

      // Validate inputs
      if (!name || !email || !password || !collegeId) {
        throw new Error("Name, email, password, and college are required");
      }

      await AsyncStorage.setItem("pendingCollegeId", collegeId);

      // Create Firebase auth account
      console.log("Creating Firebase user...");
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const firebaseUser = userCredential.user;
      console.log("Firebase user created:", firebaseUser.uid);

      // Update Firebase profile with display name
      console.log("Updating Firebase profile with name:", name);
      await updateProfile(firebaseUser, {
        displayName: name,
      });

      // Reload user to get updated properties
      console.log("Reloading Firebase user...");
      await firebaseUser.reload();
      console.log(
        "Firebase user reloaded. DisplayName:",
        firebaseUser.displayName,
      );

      // CRITICAL: Wait for Sanity sync to complete before returning
      // This ensures the user profile is created in Sanity before app navigates
      console.log("Starting Sanity sync...");
      await syncUserProfile(firebaseUser, collegeId);
      console.log("User profile synced successfully to Sanity:", firebaseUser.uid);

      await AsyncStorage.removeItem("pendingCollegeId");

      // Explicitly set the user after successful Sanity sync
      // This is required because we blocked the auth listener during signup (isSigningUpGlobal)
      // to prevent the app from loading before the Sanity profile is ready.
      setUser(firebaseUser);
      setLoading(false);

      // New users won't have a phone number, so trigger the prompt after a delay
      setTimeout(() => setShowPhonePrompt(true), 2000);
      
    } catch (error: any) {
      console.error("❌ Signup failed:", error.message);
      
      // Rollback: Force signout if sync failed so we don't leave the app with a broken user session (no sanity profile)
      try {
        await firebaseSignOut(auth);
        setUser(null);
      } catch (e) {
        console.error("Failed to rollback signup:", e);
      }

      throw new Error(error.message || "Failed to sign up");
    } finally {
      isSigningUpGlobal = false;
      // If successful, we manually updated state. If failed, we rolled back.
    }
  };

  const signInAnonymouslyFn = async () => {
    try {
      setLoading(true);
      await signInAnonymously(auth);
    } catch (error: any) {
      console.error("Error signing in anonymously:", error);
      throw new Error(error.message || "Failed to sign in as guest");
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      // Sign out from Firebase
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  const showPhonePromptFn = () => {
    setShowPhonePrompt(true);
  };

  const value: AuthContextType = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    signInAnonymously: signInAnonymouslyFn,
    showPhonePrompt: showPhonePromptFn,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <PhoneUpdatePrompt
        visible={showPhonePrompt}
        onClose={() => setShowPhonePrompt(false)}
        userDisplayName={user?.displayName || undefined}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
