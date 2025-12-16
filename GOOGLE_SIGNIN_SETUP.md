# Google Sign-In Setup Guide

## Overview
Google Sign-In has been implemented using Firebase Authentication and `@react-native-google-signin/google-signin` package.

## What's Already Implemented

### 1. Dependencies Installed
- ✅ `firebase` - Firebase SDK
- ✅ `@sanity/client` - Sanity CMS client
- ✅ `@react-native-google-signin/google-signin` - Google Sign-In for React Native

### 2. Code Implementation
- ✅ `lib/firebase.ts` - Firebase configuration with Google Auth Provider
- ✅ `contexts/AuthContext.tsx` - Authentication context with `signInWithGoogle()` function
- ✅ Google Sign-In configuration in AuthProvider
- ✅ Integration with Sanity to create/fetch user profiles
- ✅ Automatic profile sync when signing in with Google

### 3. How It Works
1. User clicks "Sign in with Google" button
2. Google Sign-In SDK opens Google account picker
3. User selects account and authorizes
4. App receives ID token from Google
5. Firebase authenticates with Google credential
6. Check if user profile exists in Sanity
   - If exists: Fetch and use existing profile
   - If not: Create new profile with Google account info
7. User is signed in and profile data is available app-wide

## Configuration Required

### Step 1: Get Google Web Client ID from Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **mujthriftz**
3. Navigate to **Authentication** > **Sign-in method**
4. Enable **Google** sign-in provider if not already enabled
5. Look for the **Web SDK configuration** section
6. Copy the **Web client ID** (looks like: `157245187258-xxxxxxxxxx.apps.googleusercontent.com`)

### Step 2: Update app.json

Replace the placeholder in `app.json`:

```json
{
  "extra": {
    "firebaseWebClientId": "157245187258-YOUR_WEB_CLIENT_ID.apps.googleusercontent.com"
  }
}
```

With your actual Web Client ID:

```json
{
  "extra": {
    "firebaseWebClientId": "157245187258-xxxxxxxxxx.apps.googleusercontent.com"
  }
}
```

### Step 3: Configure Android (if building for Android)

1. In Firebase Console, download `google-services.json`
2. Place it in `android/app/` directory
3. Make sure your `android/build.gradle` has Google services plugin

### Step 4: Configure iOS (if building for iOS)

1. In Firebase Console, download `GoogleService-Info.plist`
2. Place it in `ios/` directory
3. Add URL scheme to `ios/Info.plist`:
   ```xml
   <key>CFBundleURLTypes</key>
   <array>
     <dict>
       <key>CFBundleURLSchemes</key>
       <array>
         <string>com.googleusercontent.apps.YOUR-CLIENT-ID</string>
       </array>
     </dict>
   </array>
   ```

### Step 5: Update .env File

Add to `.env` file:
```
FIREBASE_WEB_CLIENT_ID=157245187258-xxxxxxxxxx.apps.googleusercontent.com
```

## Testing

### Test in Expo Go (Development)
```bash
npm start
```

Note: Google Sign-In may have limited functionality in Expo Go. For full testing, use a development build:

```bash
npx expo prebuild
npx expo run:android
# or
npx expo run:ios
```

### Usage in App

```typescript
import { useAuth } from '@/contexts/AuthContext';

function LoginScreen() {
  const { signInWithGoogle } = useAuth();
  
  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      // User is signed in, navigate to home screen
    } catch (error) {
      console.error('Google Sign-In failed:', error);
    }
  };
  
  return (
    <Button onPress={handleGoogleSignIn}>
      Sign in with Google
    </Button>
  );
}
```

## Features

- ✅ Automatic profile creation in Sanity for new Google users
- ✅ Profile sync with existing Sanity data
- ✅ Seamless integration with email/password authentication
- ✅ Proper sign-out handling for both Google and Firebase
- ✅ Error handling and user feedback

## Troubleshooting

### Error: "No ID token received from Google"
- Make sure `firebaseWebClientId` is correctly configured in `app.json`
- Verify the Web Client ID matches your Firebase project

### Error: "Google Sign-In failed"
- Check that Google Sign-In is enabled in Firebase Console
- Ensure you're testing on a real device or development build (not Expo Go)
- Verify SHA-1 certificate is added to Firebase (for Android)

### Profile not created in Sanity
- Check Sanity token has write permissions
- Verify `createUserProfile` function in `lib/sanity.ts`
- Check console logs for Sanity errors

## Next Steps

1. Get Web Client ID from Firebase Console
2. Update `app.json` with the actual Web Client ID
3. Test Google Sign-In on development build
4. Add SHA-1 fingerprint to Firebase for Android
5. Configure iOS URL schemes if building for iOS
