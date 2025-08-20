[← Back to README][readme-link]

# Authorization Documentation

Authorization is a critical component of the restaurant application. Without proper authentication, many features like **delivery orders**, **table bookings**, and **user preferences** are inaccessible because they require a **JWT session token**.

The authentication system is built on top of **OneEntry CMS** and uses email-based authentication with optional OTP verification.

---

## How It Works

### 1. JWT Token System
The app uses a dual-token authentication strategy:

- **`accessToken`** (JWT):
  - Used for authenticating API requests
  - Short-lived and automatically refreshed by the SDK
  - Contains user session information
  
- **`refreshToken`**:
  - Stored securely in device storage using **MMKV**
  - Long-lived (changes every 30 days or upon re-authentication)
  - Used to obtain new access tokens without requiring user login

### 2. OneEntry SDK Integration
Most token management is handled automatically by the **OneEntry SDK**:
```typescript
// SDK initialization with refresh token
export let api = defineOneEntry(url, {
    langCode: 'en_US',
    token: 'your-project-token',
    auth: {
        saveFunction,
        refreshToken: storage.getString('refresh') || undefined,
    },
});
```

---

## Authentication Flow

### Sign Up Process

1. **Form Submission**: User fills out registration form on `/(auth)/sign_up`
2. **Data Processing**: The **[CreateUserForm]** component handles form validation using **Formik**
3. **API Call**: Registration data is sent to OneEntry via `api.AuthProvider.signUp()`
4. **Account Activation**: 
   - If activation is required → User redirected to **[OTP Screen]**
   - If no activation needed → User automatically signed in

```typescript
// Example sign-up data structure
const data: ISignUpData = {
    authData: [
        { marker: 'email', value: 'user@example.com' },
        { marker: 'password', value: 'userPassword' }
    ],
    formData: [/* additional user profile data */],
    formIdentifier: 'user',
    notificationData: {
        email: 'user@example.com',
        phonePush: [],
        phoneSMS: '+19999999999',
    },
}
```

### Sign In Process

1. **Credentials Entry**: User enters email and password on `/(auth)/sign_in`
2. **Authentication**: **[SignInButton]** triggers the `signIn` function from **[AuthContext]**
3. **Token Storage**: On success, refresh token is stored in device storage
4. **User Data Fetch**: User profile and state are retrieved and synced with Redux
5. **Redirect**: User is redirected to the main app (`/(delivery)/menu`)

### OTP Verification

For accounts requiring activation:
1. User receives OTP code via email
2. **[OTPScreen]** displays input interface with custom keyboard
3. Code verification activates the account
4. User can then sign in normally

---

## [AuthContext] - Central Authentication Hub

All authentication logic is centralized in the **[AuthContext]** React context, which provides:

### Available Methods:
- **`signIn(body: IAuthPostBody)`** - Authenticate user with email/password
- **`logOut()`** - Sign out and clear user data
- **`refetch()`** - Refresh user data from server
- **`removeUser()`** - Clear local user data and tokens

### State Management:
- **`user`** - Current user entity with profile data
- **`userData`** - User's form data and preferences
- **`isLoading`** - Authentication operation status

### Integration Features:
- **Push Notifications**: Automatically registers FCM tokens when user signs in
- **User State Sync**: Integrates with **[useSyncUserState]** to sync cart/favorites
- **Error Handling**: Displays user-friendly error messages via alerts
- **Auto-redirect**: Handles OTP screen navigation for unactivated accounts

---

## Application Setup

The **[AuthContext]** wraps the entire application in `app/_layout.tsx`:

```tsx
export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <GestureHandlerRootView>
          <BottomSheetModalProvider>
            <RootLayoutNav />
          </BottomSheetModalProvider>
        </GestureHandlerRootView>
      </AuthProvider>
    </Provider>
  );
}
```

### Key Features:
- **Global Access**: All components can access auth state via `useAuth()` hook
- **Automatic Token Management**: SDK handles token refresh automatically
- **Persistent Sessions**: Users remain logged in across app restarts
- **Secure Storage**: Refresh tokens stored using MMKV for security

---

## Protected Routes & Features

Once authenticated, users gain access to:

### Delivery
- Place food delivery orders
- Track order status and history

### Booking  
- Reserve tables with date/time selection
- Make deposit payments for reservations
- Manage booking history

### User Profile
- Update personal information
- View order and booking history

---

## Security Considerations

- **Secure Storage**: Refresh tokens stored using MMKV encryption
- **Automatic Cleanup**: Tokens cleared on logout or app uninstall
- **Session Management**: Auto-refresh prevents expired session interruptions
- **Error Handling**: Graceful handling of authentication failures

For more details on user data management, see the [User State Documentation][user-state-link].

[readme-link]: ../README.md
[user-state-link]: UserState.md
[AuthContext]: ../state/contexts/AuthContext.tsx
[CreateUserForm]: ../components/auth/sign_up/CreateUserForm.tsx
[SignInButton]: ../components/auth/sign_in/SignInButton.tsx
[OTPScreen]: ../app/(auth)/otp_screen.tsx
[OTP Screen]: ../app/(auth)/otp_screen.tsx
[useSyncUserState]: ../hooks/useSyncUserState.ts
