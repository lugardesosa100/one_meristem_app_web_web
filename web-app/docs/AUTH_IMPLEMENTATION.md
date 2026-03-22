# Authentication System Documentation

## Overview

This documentation covers the comprehensive authentication system implemented for the One Meristem App. The system handles both onboarding and authenticated user flows with automatic token refresh, idle detection, and secure token management.

## Table of Contents

1. [Architecture](#architecture)
2. [Tech Stack](#tech-stack)
3. [Setup](#setup)
4. [Core Modules](#core-modules)
5. [API Endpoints](#api-endpoints)
6. [Usage Examples](#usage-examples)
7. [Token Management](#token-management)
8. [Best Practices](#best-practices)
9. [Error Handling](#error-handling)
10. [Troubleshooting](#troubleshooting)

---

## Architecture

### Authentication Flow

The system supports two distinct authentication phases:

#### 1. Onboarding Phase

- **Purpose**: For unauthenticated users (sign-up, forgot password)
- **Token Type**: Client credentials token
- **Lifetime**: 5 minutes (no refresh token)
- **Auto-refresh**: Token is automatically renewed if user remains active

#### 2. Authenticated Phase

- **Purpose**: For authenticated users after sign-in
- **Token Type**: User access token + refresh token
- **Access Token Lifetime**: 5 minutes
- **Refresh Token Lifetime**: 7 days
- **Auto-refresh**: Access token refreshed automatically using refresh token

### Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Journey                             │
└─────────────────────────────────────────────────────────────────┘

1. Sign Up Flow:
   Enter BVN → Query BVN → Populate User Data → Create Account → Send OTP → Verify Email OTP → Set Password → Sign In

2. Forgot Password Flow:
   Enter Email → Send OTP → Verify OTP → Reset Password → Sign In

3. Sign In Flow:
   Sign In → Get Access Token + Refresh Token → Access Protected Resources

4. Token Refresh Flow:
   User Active → Token Expires → Auto Refresh (Background) → Continue Session
```

---

## Tech Stack

### Core Dependencies

| Package                 | Version  | Purpose                   |
| ----------------------- | -------- | ------------------------- |
| `axios`                 | ^1.13.2  | HTTP client for API calls |
| `@tanstack/react-query` | ^5.90.10 | Server state management   |
| `zustand`               | ^5.0.8   | Client state management   |
| `js-cookie`             | ^3.0.5   | Secure cookie management  |
| `react-idle-timer`      | ^5.7.2   | User activity detection   |
| `sonner`                | ^2.0.7   | Toast notifications       |

---

## Setup

### 1. Environment Variables

Create a `.env.local` file in the `web-app` directory:

```bash
NEXT_PUBLIC_API_BASE_URL=https://onemeristemdev.meristemng.com/api/
```

**Note**: A `.env.example` file has been provided as reference.

### 2. Provider Configuration

The authentication system is already integrated into the app providers:

```tsx
// app/providers.tsx
<ThemeProvider>
  <ReactQueryProvider>
    <AuthProvider>{children}</AuthProvider>
  </ReactQueryProvider>
</ThemeProvider>
```

---

## Core Modules

### 1. Token Manager (`lib/token-manager.ts`)

Handles all token storage and retrieval operations using secure HTTP-only cookies.

#### Key Methods:

```typescript
TokenManager.setOnboardingToken(token: string, expiresIn: number)
TokenManager.getOnboardingToken(): string | undefined
TokenManager.setAuthTokens(data: TokenData): void
TokenManager.getAccessToken(): string | undefined
TokenManager.getRefreshToken(): string | undefined
TokenManager.isTokenExpired(): boolean
TokenManager.clearAllTokens(): void
```

#### Features:

- Automatic expiry calculation (30-second buffer for network latency)
- Secure cookie configuration (SameSite, Secure in production)
- Separate storage for onboarding and authenticated tokens

---

### 2. Auth Store (`lib/auth-store.ts`)

Zustand store for managing authentication state with persistence.

#### State Shape:

```typescript
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isOnboarding: boolean;
  tempEmail: string | null;
}
```

#### Actions:

- `setUser(user: User | null)` - Set current user
- `setAuthenticated(isAuthenticated: boolean)` - Update auth status
- `setOnboarding(isOnboarding: boolean)` - Track onboarding state
- `setTempEmail(email: string | null)` - Store email temporarily during sign-up
- `logout()` - Clear all auth state

---

### 3. Axios Instance (`lib/axios.ts`)

Configured Axios instance with interceptors for automatic token handling.

#### Features:

##### Request Interceptor:

- Automatically attaches Bearer token to all requests
- Prioritizes authenticated token over onboarding token
- Checks token expiry before sending
- **Supports `skipAuth` flag** to skip auth headers for specific requests (e.g., OAuth2 token endpoints)

##### Response Interceptor:

- Detects 401 errors
- Automatically refreshes expired tokens
- Queues failed requests during refresh
- Redirects to sign-in on refresh failure

#### Skip Authentication Pattern:

For requests that should not include Bearer tokens (like OAuth2 token endpoints), use the `skipAuth` flag:

```typescript
// In lib/api/auth.ts
const response = await axiosInstance.post(
  "users/oauth2/token",
  params.toString(),
  {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    skipAuth: true, // ← Skip adding Authorization header
  }
);
```

**When to use `skipAuth: true`:**

- `getOnboardingToken()` - Client credentials request
- `signIn()` - Password grant request
- `refreshToken()` - Refresh token request

**Why?** OAuth2 token endpoints authenticate via client credentials in the request body, not via Bearer token. Passing a Bearer token can cause authentication conflicts.

#### Error Handling:

```typescript
export const handleApiError = (error: unknown): ApiError => {
  // Returns normalized error object with:
  // - message: User-friendly error message
  // - status: HTTP status code
  // - error: Error type
  // - error_description: Detailed error description
};
```

---

### 4. Auth API (`lib/api/auth.ts`)

Centralized API functions for all authentication endpoints.

#### Available Functions:

```typescript
authApi.getOnboardingToken(): Promise<OnboardingTokenResponse>
authApi.queryBvn(payload: BvnQueryPayload): Promise<BvnQueryResponse>
authApi.signIn(payload: SignInPayload): Promise<SignInTokenResponse>
authApi.signUp(payload: SignUpPayload): Promise<SignUpResponse>
authApi.sendSignUpOtp(payload: SendOtpPayload): Promise<SendOtpResponse>
authApi.verifySignUpOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse>
authApi.sendPasswordResetOtp(payload: SendOtpPayload): Promise<SendOtpResponse>
authApi.verifyPasswordResetOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse>
authApi.setPassword(payload: SetPasswordPayload): Promise<SetPasswordResponse>
authApi.resetPassword(payload: PasswordResetPayload): Promise<PasswordResetResponse>
authApi.refreshToken(): Promise<SignInTokenResponse>
```

---

### 5. Auth Hooks (`hooks/use-auth.ts`)

React hooks powered by React Query for easy component integration.

#### Available Hooks:

##### `useSignIn()`

```typescript
const { mutate, isPending, isError, error } = useSignIn();

mutate({
  username: "user@example.com",
  password: "Password@123",
});
```

##### `useBvnQuery()`

```typescript
const { mutate, isPending, data } = useBvnQuery();

mutate({
  bvn: "12345678901",
  idType: "BVN",
  country: "NG",
});

// Response data includes: firstName, lastName, email, phoneNumber
```

##### `useSignUp()`

```typescript
const { mutate, isPending } = useSignUp();

mutate({
  bvn: "12345678901",
  email: "user@example.com",
  firstName: "John",
  lastName: "Doe",
  phoneNumber: "+2349098989876",
});
```

##### `useSetPassword()`

```typescript
const { mutate, isPending } = useSetPassword();

mutate({
  email: tempEmail,
  password: "Password@123",
  confirmPassword: "Password@123",
});
```

##### `useAuth()`

```typescript
const { user, isAuthenticated, logout, isTokenValid } = useAuth();
```

---

### 6. Token Refresh Hook (`hooks/use-token-refresh.ts`)

Background token refresh powered by react-idle-timer with auto-logout functionality.

#### Configuration:

```typescript
useTokenRefresh({
  enabled: true,
  idleTimeout: 1000 * 60 * 2, // 2 minutes - total idle time before logout
  warningTimeout: 1000 * 60 * 1.5, // 1.5 minutes - when warning dialog appears
  refreshInterval: 1000 * 60 * 4, // 4 minutes - token refresh interval
});
```

#### Behavior:

1. **Active User**: Refreshes token every 4 minutes
2. **Idle Warning**: After 1 minute 30 seconds of inactivity, shows a countdown warning dialog
3. **Countdown**: 30-second countdown with option to "Stay Logged In"
4. **Auto Logout**: Automatically logs out user after 2 minutes of total inactivity
5. **User Returns**: If user clicks "Stay Logged In" or interacts before countdown ends, session continues
6. **Different Phases**:
   - Onboarding: Requests new client credentials token (no auto-logout for onboarding)
   - Authenticated: Uses refresh token to get new access token

#### Return Values:

```typescript
const {
  refreshToken, // Function to manually refresh token
  getRemainingTime, // Time remaining until idle (from react-idle-timer)
  getLastActiveTime, // Last activity timestamp
  showWarning, // Boolean - whether warning dialog should be shown
  countdown, // Number - seconds remaining before logout
  handleStayLoggedIn, // Function to reset idle timer and dismiss warning
  performLogout, // Function to immediately logout
} = useTokenRefresh();
```

---

### 7. Idle Timeout Dialog (`components/providers/idle-timeout-dialog.tsx`)

A modal dialog that appears when the user has been idle for 1 minute 30 seconds, warning them of imminent logout.

#### Features:

- **Visual Countdown**: Displays remaining seconds before logout
- **Subsidiary Colors**: Uses CSS variables for theme-aware styling
- **Two Actions**:
  - "Stay Logged In" - Resets the idle timer and continues session
  - "Logout Now" - Immediately logs the user out
- **Dark Mode Support**: Fully supports light and dark themes

---

## API Endpoints

### Base URL

```
https://onemeristemdev.meristemng.com/api/
```

### 1. Get Onboarding Token

**Endpoint**: `POST /users/oauth2/token`

**Purpose**: Get client credentials token for onboarding operations

**Request**:

```json
{
  "grant_type": "client_credentials",
  "client_id": "mobile-service",
  "client_secret": "secret"
}
```

**Response (200)**:

```json
{
  "access_token": "eyJraWQiOiJ...",
  "token_type": "Bearer",
  "expires_in": 299
}
```

**Error (401)**:

```json
{
  "error": "invalid_client"
}
```

---

### 2. Sign In

**Endpoint**: `POST /users/oauth2/token`

**Purpose**: Authenticate user and get access + refresh tokens

**Request**:

```json
{
  "grant_type": "password",
  "client_id": "mobile-service",
  "client_secret": "secret",
  "scope": "profile",
  "username": "user@example.com",
  "password": "Password@123"
}
```

**Response (200)**:

```json
{
  "access_token": "eyJraWQiOiJ...",
  "refresh_token": "GvJCpncttFQ...",
  "token_type": "Bearer",
  "expires_in": 299
}
```

**Error (400)**:

```json
{
  "error_description": "Invalid username",
  "error": "invalid_request"
}
```

**Error (401)**:

```json
{
  "path": "/api/users/error",
  "error": "Unauthorized",
  "message": "Full authentication is required to access this resource",
  "timestamp": "2025-11-26 04:56:04",
  "status": 401
}
```

---

### 3. BVN Query (Pre-Sign Up)

**Endpoint**: `POST /users/onboard/bvn-query`

**Purpose**: Query user information using BVN before sign-up

**Authorization**: Requires onboarding token (automatically handled)

**Request**:

```json
{
  "bvn": "00000000000",
  "idType": "BVN",
  "country": "NG"
}
```

**Response (200)**:

```json
{
  "timestamp": "2025-12-18 10:13:58",
  "status": "200 OK",
  "message": "Successful",
  "data": {
    "firstName": "Joe",
    "lastName": "Leo",
    "phoneNumber": "0123456789",
    "email": "Joe@smileidentity.com",
    "emailVerified": false,
    "passwordSet": false
  }
}
```

**Error (400)**:

```json
{
  "date": "2025-12-18 10:14:32",
  "message": "Method Argument Not Valid...",
  "description": "uri=/api/users/onboard/bvn-query",
  "errors": ["bvn: Pass a valid bvn"]
}
```

---

### 4. Sign Up

**Endpoint**: `POST /users/base`

**Purpose**: Create new user account (after BVN verification)

**Authorization**: Requires onboarding token (automatically handled)

**Request**:

```json
{
  "bvn": "12345678901",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+2349098989876"
}
```

**Response (201)**:

```json
{
  "timestamp": "2025-11-26 04:30:44",
  "status": "201 CREATED",
  "message": "Created successfully.",
  "data": {
    "status": 4,
    "id": 11,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "09098989876"
  }
}
```

**Error (400)**:

```json
{
  "date": "2025-11-26 04:31:09",
  "message": "Email or Phone number already exists....",
  "description": "uri=/api/users/base",
  "errors": []
}
```

---

### 5. Set Password

**Endpoint**: `PUT /users/base/set-password`

**Purpose**: Set password for newly created account

**Authorization**: Requires onboarding token (automatically handled)

**Request**:

```json
{
  "email": "user@example.com",
  "password": "Password@123",
  "confirmPassword": "Password@123"
}
```

**Response (200)**:

```json
{
  "timestamp": "2025-11-26 04:34:23",
  "status": "200 OK",
  "message": "Successful.",
  "data": {
    "message": "Password successfully set.",
    "success": true
  }
}
```

**Error (400)**:

```json
{
  "date": "2025-11-26 04:35:09",
  "message": "Password already set or user not found. Please contact support if the issue persists....",
  "description": "uri=/api/users/base/set-password",
  "errors": []
}
```

---

## Usage Examples

### Example 1: Sign Up Flow with BVN Verification

```typescript
"use client";

import { useBvnQuery, useSignUp } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export function SignUpForm() {
  const router = useRouter();
  const { mutate: queryBvn, isPending: isBvnLoading } = useBvnQuery();
  const { mutate: signUp, isPending: isSignUpLoading } = useSignUp();
  const [bvnVerified, setBvnVerified] = useState(false);
  const [userData, setUserData] = useState(null);

  // Auto-query BVN when 11 digits entered
  const handleBvnChange = (bvn: string) => {
    if (bvn.length === 11) {
      queryBvn(
        { bvn, idType: "BVN", country: "NG" },
        {
          onSuccess: (data) => {
            setUserData(data.data);
            setBvnVerified(true);
          },
        }
      );
    }
  };

  const handleSubmit = (data: SignUpFormData) => {
    signUp(
      {
        bvn: data.bvn,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
      },
      {
        onSuccess: () => {
          router.push("/set-password");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* BVN field - triggers auto-query at 11 digits */}
      {/* First Name, Last Name - readonly after BVN verification */}
      {/* Email, Phone Number - editable */}
      <button type="submit" disabled={isSignUpLoading || !bvnVerified}>
        {isSignUpLoading ? "Creating account..." : "Sign Up"}
      </button>
    </form>
  );
}
```

---

### Example 2: Set Password Flow

```typescript
"use client";

import { useSetPassword } from "@/hooks/use-auth";
import { useAuthStore } from "@/lib/auth-store";
import { useRouter } from "next/navigation";

export function SetPasswordForm() {
  const router = useRouter();
  const { tempEmail } = useAuthStore();
  const { mutate: setPassword, isPending } = useSetPassword();

  const handleSubmit = (data: SetPasswordFormData) => {
    if (!tempEmail) {
      toast.error("Email not found. Please sign up again.");
      return;
    }

    setPassword(
      {
        email: tempEmail,
        password: data.password,
        confirmPassword: data.confirmPassword,
      },
      {
        onSuccess: () => {
          router.push("/sign-in");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? "Setting password..." : "Set Password"}
      </button>
    </form>
  );
}
```

---

### Example 3: Sign In Flow

```typescript
"use client";

import { useSignIn } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

export function SignInForm() {
  const router = useRouter();
  const { mutate: signIn, isPending } = useSignIn();

  const handleSubmit = (data: SignInFormData) => {
    signIn(
      {
        username: data.email,
        password: data.password,
      },
      {
        onSuccess: () => {
          router.push("/dashboard");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
```

---

### Example 4: Protected Route

```typescript
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { isAuthenticated, isTokenValid } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated || !isTokenValid) {
      router.push("/sign-in");
    }
  }, [isAuthenticated, isTokenValid, router]);

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  return <div>Dashboard Content</div>;
}
```

---

### Example 5: Using Auth State

```typescript
"use client";

import { useAuth } from "@/hooks/use-auth";

export function UserProfile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div>
      <h2>
        Welcome, {user.firstName} {user.lastName}
      </h2>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phoneNumber}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

---

## Token Management

### Token Storage Strategy

Tokens are stored in secure HTTP cookies with the following configuration:

```typescript
{
  secure: process.env.NODE_ENV === "production",  // HTTPS only in production
  sameSite: "strict",                             // CSRF protection
  path: "/",                                      // Available app-wide
  expires: Date                                   // Automatic expiry
}
```

### Token Types

#### 1. Onboarding Token

- **Cookie Name**: `onboarding_token`
- **Lifetime**: 5 minutes
- **Purpose**: Accessing sign-up and password reset endpoints
- **Auto-refresh**: Yes (if user remains active)

#### 2. Access Token

- **Cookie Name**: `access_token`
- **Lifetime**: 5 minutes
- **Purpose**: Accessing protected resources
- **Auto-refresh**: Yes (using refresh token)

#### 3. Refresh Token

- **Cookie Name**: `refresh_token`
- **Lifetime**: 7 days
- **Purpose**: Obtaining new access tokens
- **Auto-refresh**: No (requires re-authentication after expiry)

### Token Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                    Token Lifecycle                           │
└─────────────────────────────────────────────────────────────┘

1. Token Created → Stored in Cookie → Added to Request Headers

2. Token Nearing Expiry (30s buffer) → Marked as Expired

3. Request with Expired Token → Interceptor Catches → Refresh → Retry

4. Refresh Token Expired → Clear All Tokens → Redirect to Sign In
```

---

## Best Practices

### 1. Never Store Tokens in Local Storage

```typescript
// ❌ DON'T DO THIS
localStorage.setItem('token', accessToken);

// ✅ DO THIS (already handled by TokenManager)
TokenManager.setAuthTokens({ accessToken, ... });
```

**Reason**: Local storage is vulnerable to XSS attacks. Cookies with `httpOnly` flag (when used in production) are more secure.

---

### 2. Always Use Hooks for Auth Operations

```typescript
// ❌ DON'T DO THIS
import { authApi } from "@/lib/api/auth";
authApi.signIn({ username, password });

// ✅ DO THIS
const { mutate: signIn } = useSignIn();
signIn({ username, password });
```

**Reason**: Hooks provide built-in state management, error handling, and loading states.

---

### 3. Handle Loading States

```typescript
// ✅ GOOD
const { mutate, isPending, isError, error } = useSignIn();

return (
  <button disabled={isPending}>
    {isPending ? "Signing in..." : "Sign In"}
  </button>
);
```

---

### 4. Handle Errors Gracefully

```typescript
// ✅ GOOD
signIn(credentials, {
  onSuccess: () => {
    router.push("/dashboard");
  },
  onError: (error) => {
    // Error is automatically toasted, but you can add custom logic
    console.error("Sign in failed:", error);
  },
});
```

---

### 5. Protect Routes Properly

```typescript
// ✅ GOOD - Server Component (page.tsx)
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function DashboardPage() {
  const accessToken = cookies().get("access_token");

  if (!accessToken) {
    redirect("/sign-in");
  }

  return <DashboardContent />;
}
```

---

### 6. Use Temp Email for Multi-Step Forms

```typescript
// Step 1: Sign Up
const { mutate: signUp } = useSignUp();
signUp(userData); // Automatically stores email in tempEmail

// Step 2: Set Password
const { tempEmail } = useAuthStore();
const { mutate: setPassword } = useSetPassword();
setPassword({
  email: tempEmail, // Retrieve stored email
  password,
  confirmPassword,
});
```

---

## Error Handling

### Error Types

#### 1. Network Errors

```typescript
{
  message: "No response from server. Please check your connection.";
}
```

**Action**: Display user-friendly message, retry logic

---

#### 2. Validation Errors (400)

```typescript
{
  message: "Email or Phone number already exists....",
  status: 400,
  errors: []
}
```

**Action**: Display field-specific errors, guide user to correct input

---

#### 3. Authentication Errors (401)

```typescript
{
  message: "Full authentication is required to access this resource",
  status: 401,
  error: "Unauthorized"
}
```

**Action**: Automatic token refresh attempt, redirect to sign-in if failed

---

#### 4. Token Refresh Errors

```typescript
{
  error: "invalid_token";
}
```

**Action**: Clear all tokens, redirect to sign-in

---

### Error Handling Flow

```
Error Occurs → handleApiError() → Normalize Error → Toast Notification
                                                    ↓
                                              Custom Handler (optional)
```

---

## Troubleshooting

### Issue 1: Tokens Not Persisting

**Symptoms**: User logged out after page refresh

**Solution**:

1. Check cookie settings in browser DevTools
2. Ensure `.env.local` is properly configured
3. Verify `NEXT_PUBLIC_API_BASE_URL` is set

---

### Issue 2: Token Refresh Not Working

**Symptoms**: User logged out after 5 minutes despite being active

**Solution**:

1. Check browser console for refresh errors
2. Verify `AuthProvider` is properly wrapped in providers
3. Check idle timer configuration
4. Ensure refresh token exists in cookies

**Debug**:

```typescript
import { TokenManager } from "@/lib/token-manager";

console.log("Access Token:", TokenManager.getAccessToken());
console.log("Refresh Token:", TokenManager.getRefreshToken());
console.log("Is Expired:", TokenManager.isTokenExpired());
```

---

### Issue 3: CORS Errors

**Symptoms**: Request blocked by CORS policy

**Solution**:

1. Verify API base URL is correct
2. Check server CORS configuration
3. Ensure credentials are included in requests (already configured)

---

### Issue 4: Infinite Refresh Loop

**Symptoms**: Token refresh called repeatedly

**Solution**:

1. Check if `isRefreshing` flag is properly managed
2. Verify refresh token is valid
3. Clear all cookies and re-authenticate

**Fix**:

```typescript
TokenManager.clearAllTokens();
window.location.href = "/sign-in";
```

---

### Issue 5: Sign Up Works But Set Password Fails

**Symptoms**: "Email not found" error during set password

**Solution**:

1. Verify `tempEmail` is stored after sign-up
2. Check if user navigated away and lost state
3. Ensure Zustand persist is working

**Debug**:

```typescript
import { useAuthStore } from "@/lib/auth-store";

const { tempEmail } = useAuthStore();
console.log("Temp Email:", tempEmail);
```

---

## Advanced Configuration

### Customizing Token Refresh Intervals

```typescript
// components/providers/auth-provider.tsx
useTokenRefresh({
  enabled: true,
  idleTimeout: 1000 * 60 * 5, // 5 minutes total idle timeout
  warningTimeout: 1000 * 60 * 4.5, // Warning appears at 4.5 minutes (30s before logout)
  refreshInterval: 1000 * 60 * 3, // Refresh every 3 minutes
});
```

**Note**: The warning dialog will appear at `warningTimeout` and the user will be logged out at `idleTimeout`. The countdown duration is `idleTimeout - warningTimeout`.

---

### Customizing Cookie Options

```typescript
// lib/token-manager.ts
private static readonly COOKIE_OPTIONS = {
  secure: true,                    // Always use HTTPS
  sameSite: "lax" as const,       // More permissive CSRF protection
  path: "/",
  domain: ".meristemng.com",      // Share across subdomains
};
```

---

### Adding Request/Response Logging

```typescript
// lib/axios.ts
axiosInstance.interceptors.request.use((config) => {
  console.log("Request:", config.method?.toUpperCase(), config.url);
  // ... existing code
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    console.log("Response:", response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error("Error:", error.response?.status, error.config?.url);
    // ... existing code
  }
);
```

---

## Security Considerations

### 1. Token Storage

- ✅ Tokens stored in cookies (not localStorage)
- ✅ `SameSite=strict` prevents CSRF
- ✅ `Secure` flag in production (HTTPS only)
- ✅ Automatic expiry

### 2. Token Refresh

- ✅ Refresh queue prevents race conditions
- ✅ Failed refresh clears all tokens
- ✅ Automatic redirect on auth failure

### 3. Request Security

- ✅ Automatic token injection
- ✅ Token validation before sending
- ✅ Error handling for invalid tokens

### 4. Client-Side Protection

- ✅ Protected route patterns
- ✅ Token expiry checking
- ✅ Automatic logout on security events

---

## File Structure

```
web-app/
├── lib/
│   ├── axios.ts                 # Configured Axios instance
│   ├── auth-store.ts            # Zustand auth store
│   ├── token-manager.ts         # Token management utilities
│   └── api/
│       └── auth.ts              # Auth API functions
├── hooks/
│   ├── use-auth.ts              # Auth React Query hooks
│   └── use-token-refresh.ts     # Token refresh hook with auto-logout
├── components/
│   └── providers/
│       ├── auth-provider.tsx    # Auth provider component
│       └── idle-timeout-dialog.tsx  # Idle warning countdown dialog
├── app/
│   └── providers.tsx            # Main providers wrapper
└── .env.local                   # Environment variables (create this)
```

---

## API Response Status Codes

| Code | Meaning      | Action                            |
| ---- | ------------ | --------------------------------- |
| 200  | Success      | Process response                  |
| 201  | Created      | Resource created successfully     |
| 400  | Bad Request  | Display validation errors         |
| 401  | Unauthorized | Attempt token refresh or redirect |
| 403  | Forbidden    | Show access denied message        |
| 404  | Not Found    | Show not found message            |
| 500  | Server Error | Show generic error, retry         |

---

## Testing Checklist

- [ ] Enter BVN on sign-up page (11 digits)
- [ ] BVN auto-queries when 11th digit entered
- [ ] User data populated after BVN verification
- [ ] First Name and Last Name fields are read-only
- [ ] Email and Phone Number fields are editable
- [ ] Sign up with valid data after BVN verification
- [ ] Sign up with existing email (error handling)
- [ ] Set password after sign up
- [ ] Sign in with valid credentials
- [ ] Sign in with invalid credentials (error handling)
- [ ] Token auto-refresh while active
- [ ] Idle warning dialog appears after 1.5 minutes of inactivity
- [ ] Countdown timer works correctly in warning dialog
- [ ] "Stay Logged In" button resets idle timer and dismisses dialog
- [ ] "Logout Now" button immediately logs out user
- [ ] Auto logout occurs after 2 minutes of total inactivity
- [ ] Token persists after page refresh
- [ ] Logout clears all tokens
- [ ] Protected routes redirect to sign-in
- [ ] Multiple failed requests queue during refresh
- [ ] Refresh token failure redirects to sign-in
- [ ] Warning dialog respects subsidiary colors

---

## Summary

This authentication system provides:

✅ **Automatic token management** - No manual token handling required  
✅ **Secure storage** - Cookies with proper security flags  
✅ **Idle detection** - Auto-refresh only when user is active  
✅ **Auto logout** - Automatically logs out inactive users after 2 minutes  
✅ **Warning dialog** - 30-second countdown warning before logout  
✅ **Subsidiary theming** - Warning dialog uses subsidiary-specific colors  
✅ **Error handling** - Comprehensive error handling with user feedback  
✅ **Type safety** - Full TypeScript support  
✅ **Best practices** - Industry-standard patterns and security  
✅ **Developer experience** - Simple hooks-based API

---

## Support

For issues or questions:

1. Check [Troubleshooting](#troubleshooting) section
2. Review [Usage Examples](#usage-examples)
3. Verify [Setup](#setup) is complete
4. Check browser console for errors
5. Review network tab for API responses

---

## Changelog

### Version 1.3.0 (Email OTP Verification)

- Sign-up flow now requires email OTP verification before setting password
- Added unified `/verify-otp` page for both sign-up and forgot-password flows
- Added `authApi.sendSignUpOtp()` and `authApi.verifySignUpOtp()` API functions (otpType: 1)
- Added `useSendSignUpOtp()` and `useVerifySignUpOtp()` React Query hooks
- OTP verification page dynamically adjusts UI based on flow type
- Old `/password-reset-otp` route now redirects to `/verify-otp`
- Updated documentation

### Version 1.2.0 (BVN-Based Sign Up)

- Added BVN query endpoint integration (`users/onboard/bvn-query`)
- Sign-up form now requires BVN verification first
- Auto-query triggers when user enters 11 BVN digits
- User data (firstName, lastName, email, phoneNumber) populated from BVN query
- First Name and Last Name fields are read-only after BVN verification
- Email and Phone Number remain editable
- Added `useBvnQuery()` React Query hook
- Added `authApi.queryBvn()` API function
- Updated documentation

### Version 1.1.0 (Auto-Logout Feature)

- Added automatic logout after 2 minutes of inactivity
- Added warning countdown dialog appearing 30 seconds before logout
- Added "Stay Logged In" functionality to reset idle timer
- Added "Logout Now" button for immediate logout
- Warning dialog uses subsidiary-specific colors via CSS variables
- Updated documentation with new features

### Version 1.0.0 (Initial Release)

- Complete authentication system
- Token management with auto-refresh
- Idle timer integration
- Comprehensive error handling
- Full TypeScript support
- Documentation

---

**Last Updated**: December 18, 2025  
**Author**: One Meristem Development Team
