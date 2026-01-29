import { PhoneUpdatePrompt } from "@/components/PhoneUpdatePrompt";
import { auth } from "@/lib/firebase";
import { getUserProfile } from "@/lib/sanity";
import { syncUserProfile } from "@/utils/syncUserProfile";
import {
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    User as FirebaseUser,
    onAuthStateChanged,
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
  showPhonePrompt: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPhonePrompt, setShowPhonePrompt] = useState(false);

  useEffect(() => {
    // Listen to Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);

      // Background sync with Sanity
      if (firebaseUser) {
        syncUserProfile(firebaseUser).catch(() => {
          console.log("Profile sync failed, but user is still authenticated");
        });

        // Check if user has phone number and show prompt if needed (only on first login)
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          
          // Only show prompt if user doesn't have a phone number
          if (profile && !profile.phone) {
            // Check if we've already shown the prompt for this user (using localStorage)
            const promptShownKey = `phone_prompt_shown_${firebaseUser.uid}`;
            const hasBeenShown = localStorage.getItem(promptShownKey);
            
            if (!hasBeenShown) {
              // Show phone prompt after a short delay to allow app to load
              setTimeout(() => {
                setShowPhonePrompt(true);
                // Mark that we've shown the prompt for this user
                localStorage.setItem(promptShownKey, 'true');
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
    try {
      // Create Firebase auth account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const firebaseUser = userCredential.user;

      // Update Firebase profile with display name
      await updateProfile(firebaseUser, {
        displayName: name,
      });

      // Background sync to Sanity - don't block on this
      syncUserProfile(firebaseUser, collegeId).catch(() => {});
    } catch (error: any) {
      console.error("Error signing up:", error);
      throw new Error(error.message || "Failed to sign up");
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
