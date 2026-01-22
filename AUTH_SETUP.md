# Authentication Setup for Thriftz App

## Overview
The app now includes a complete authentication flow that requires users to sign in or sign up before accessing the main app features.

## Features Implemented

### 1. **Authentication Context** (`contexts/AuthContext.tsx`)
- Manages authentication state globally
- Persists user session using AsyncStorage
- Provides authentication methods:
  - `signIn(email, password)` - Email/password authentication
  - `signUp(name, email, password)` - User registration
  - `signInWithGoogle()` - Google OAuth (mock implementation)
  - `signOut()` - Sign out and clear session

### 2. **Login Screen** (`app/(auth)/login.tsx`)
5
- Email and password fields
- Google Sign-In button
- Link to Sign Up page
- Forgot Password option
- Form validation and error handling
- Loading states

### 3. **Sign Up Screen** (`app/(auth)/signup.tsx`)
- Full name, email, and password fields
- Password confirmation
- Google Sign-Up button
- Terms of Service agreement
- Link to Login page
- Form validation (6+ character passwords, matching passwords)
- Loading states

### 4. **Profile Integration** (`app/(tabs)/profile.tsx`)
- Displays logged-in user information
- Sign Out functionality with confirmation dialog
- Conditional rendering based on auth state

### 5. **Protected Routes** (`app/_layout.tsx`)
- Automatic redirect to login when not authenticated
- Automatic redirect to tabs when authenticated
- Session persistence across app restarts

## Installation

Run the following command to install the required dependency:

```bash
npm install
```

The `@react-native-async-storage/async-storage` package has been added to `package.json`.

## Current Implementation

### Mock Authentication
The current implementation uses **mock authentication** for development purposes. The `AuthContext` includes TODO comments where you should integrate with your actual backend API.

### To Integrate with Real Backend:

1. **Update `signIn` method** in `contexts/AuthContext.tsx`:
   ```typescript
   const signIn = async (email: string, password: string) => {
     const response = await fetch('YOUR_BACKEND_URL/api/auth/login', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ email, password }),
     });
     const data = await response.json();
     // Handle response and save user data
   };
   ```

2. **Update `signUp` method**:
   ```typescript
   const signUp = async (name: string, email: string, password: string) => {
     const response = await fetch('YOUR_BACKEND_URL/api/auth/register', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ name, email, password }),
     });
     const data = await response.json();
     // Handle response and save user data
   };
   ```

3. **Implement Google Sign-In**:
   - Install: `expo install expo-auth-session expo-crypto`
   - Follow [Expo Google Sign-In documentation](https://docs.expo.dev/guides/google-authentication/)
   - Update `signInWithGoogle` method with proper OAuth flow

## File Structure

```
thriftz-app/
├── contexts/
│   └── AuthContext.tsx          # Authentication context and logic
├── app/
│   ├── (auth)/
│   │   ├── _layout.tsx          # Auth screens layout
│   │   ├── login.tsx            # Login screen
│   │   └── signup.tsx           # Sign up screen
│   ├── (tabs)/
│   │   ├── profile.tsx          # Profile screen (updated with auth)
│   │   └── ...                  # Other tab screens
│   └── _layout.tsx              # Root layout with auth protection
└── package.json                 # Updated with AsyncStorage dependency
```

## User Flow

1. **App Launch**: User is redirected to Login screen if not authenticated
2. **Sign Up**: New users can create an account with name, email, password or Google
3. **Sign In**: Existing users can log in with email/password or Google
4. **Protected Access**: Once authenticated, users can access all tabs
5. **Session Persistence**: User stays logged in across app restarts
6. **Sign Out**: Users can sign out from the Profile tab

## Design Features

- **Purple/Pink Theme**: Consistent with Thriftz branding (#A855F7, #EC4899)
- **Material Icons**: Using IconSymbol component for cross-platform icons
- **Responsive Layout**: Keyboard-aware inputs and scroll views
- **Loading States**: Activity indicators during authentication
- **Error Handling**: Alert dialogs for validation and error messages

## Next Steps

1. **Backend Integration**: Replace mock authentication with actual API calls
2. **Google OAuth**: Implement real Google Sign-In using expo-auth-session
3. **Password Reset**: Add forgot password functionality
4. **Email Verification**: Add email verification flow
5. **Social Login**: Add more OAuth providers (Facebook, Apple)
6. **Profile Completion**: Add onboarding flow after signup
7. **Biometric Auth**: Add fingerprint/face ID for returning users

## Testing

To test the authentication flow:
1. Run `npm start` in the terminal
2. Open the app on your device or simulator
3. You'll be redirected to the Login screen
4. Sign up with any name, email, and password (mock - no validation)
5. After signup, you'll be redirected to the main tabs
6. Navigate to Profile tab to see your user info
7. Sign out to return to Login screen

## Notes

- The app uses AsyncStorage for session persistence
- All navigation is handled automatically by the root layout
- The authentication state is managed globally via React Context
- Mock authentication accepts any credentials for development
