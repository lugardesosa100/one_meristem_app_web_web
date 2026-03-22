# Sign In Flow Documentation

## Overview

The sign-in form is now fully integrated with the authentication system using React Query and the backend API.

---

## Implementation

### Sign-In Form (`components/onboarding/sign-in-form.tsx`)

**Features**:
- ✅ Form validation with Zod
- ✅ React Query integration via `useSignIn()` hook
- ✅ Automatic token storage (access + refresh tokens)
- ✅ Loading states and error handling
- ✅ Toast notifications
- ✅ Navigation to dashboard on success

**Code**:
```typescript
const { mutate: signIn, isPending } = useSignIn();

const onSubmit = (data: SignInFormValues) => {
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
```

---

## API Integration

### Endpoint
`POST /users/oauth2/token`

### Request Format
**Content-Type**: `application/x-www-form-urlencoded`

**Data**:
```
grant_type=password&client_id=mobile-service&client_secret=secret&scope=profile&username=user@example.com&password=Password@123
```

### Important: No Bearer Token
The sign-in request uses `skipAuth: true` to prevent sending any Authorization header. OAuth2 token endpoints authenticate via client credentials in the request body, not via Bearer token.

```typescript
const response = await axiosInstance.post(
  "users/oauth2/token",
  params.toString(),
  {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    skipAuth: true,  // ← No Authorization header sent
  }
);
```

### Response
```json
{
  "access_token": "eyJraWQiOiJ...",
  "refresh_token": "GvJCpncttFQ...",
  "token_type": "Bearer",
  "expires_in": 299
}
```

---

## User Flow

```
1. User navigates to /sign-in
   ↓
2. Enters email and password
   ↓
3. Form validates inputs (Zod)
   ↓
4. API call with URL-encoded credentials
   ↓
5. Response: access_token + refresh_token
   ↓
6. Tokens stored in cookies (TokenManager)
   ↓
7. Auth state updated (isAuthenticated = true)
   ↓
8. Toast: "Sign in successful"
   ↓
9. Navigate to /dashboard
   ↓
10. Token auto-refresh starts (every 4 minutes)
```

---

## What Happens Automatically

### Token Management
- ✅ Access token stored in cookie (5 min expiry)
- ✅ Refresh token stored in cookie (7 days)
- ✅ Onboarding token cleared (if exists)
- ✅ Token expiry tracked

### State Management
- ✅ `isAuthenticated` set to `true`
- ✅ `isOnboarding` set to `false`
- ✅ State persisted in localStorage

### Background Services
- ✅ Token refresh starts automatically
- ✅ Idle detection activated
- ✅ Request interceptors enabled

---

## Dashboard Page

Created a protected dashboard page at `/app/dashboard/page.tsx`:

**Features**:
- ✅ Protected route (redirects to sign-in if not authenticated)
- ✅ Displays user info (when available)
- ✅ Logout functionality
- ✅ Loading state while checking authentication
- ✅ Responsive design with dark mode support

---

## Error Handling

### Invalid Credentials (400)
```json
{
  "error_description": "Invalid username",
  "error": "invalid_request"
}
```
**User sees**: Toast with error message

### Unauthorized (401)
```json
{
  "error": "Unauthorized",
  "message": "Full authentication is required"
}
```
**User sees**: Toast with error message

### Network Error
**User sees**: "No response from server. Please check your connection."

---

## Testing

### Test Sign-In

1. **Navigate to** `/sign-in`
2. **Enter credentials**:
   - Email: `imeh@yopmail.com`
   - Password: `Password@123`
3. **Click** "Sign Into Your Account"
4. **Verify**:
   - Toast: "Sign in successful"
   - Navigate to `/dashboard`
   - Access and refresh tokens in cookies (DevTools → Application → Cookies)
   - Auth state in localStorage (key: `auth-storage`)

### Test Invalid Credentials

1. Enter wrong password
2. **Verify**: Error toast displayed

### Test Protected Route

1. Without signing in, navigate to `/dashboard`
2. **Verify**: Redirected to `/sign-in`

### Test Token Refresh

1. Sign in and stay on dashboard
2. Wait 5+ minutes
3. **Verify**: 
   - Token refreshed automatically (Network tab)
   - No logout or errors
   - User remains on dashboard

### Test Logout

1. Sign in and navigate to dashboard
2. Click "Logout" button
3. **Verify**:
   - All tokens cleared
   - Redirected to `/sign-in`
   - Can't access `/dashboard` without signing in again

---

## Integration with Other Flows

### After Sign-Up
```
Sign Up → Set Password → Navigate to Sign In → User signs in → Dashboard
```

### After Forgot Password
```
Forgot Password → Verify OTP → Set New Password → Navigate to Sign In → User signs in → Dashboard
```

---

## User Data

**Note**: The JWT access token contains user information in the payload:
```json
{
  "sub": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "email": "user@example.com",
  "phoneNumber": "09098989876",
  "id": 11,
  "roles": [...],
  "status": 4
}
```

To display user data in the dashboard, you may need to:
1. Decode the JWT token client-side, OR
2. Make a separate API call to fetch user profile

For now, the dashboard shows a welcome message. The `user` state in the auth store can be populated when user data is retrieved.

---

## Files Modified

1. ✅ `components/onboarding/sign-in-form.tsx` - Connected to API
2. ✅ `app/dashboard/page.tsx` - Created protected dashboard

## Files Used

1. ✅ `hooks/use-auth.ts` - `useSignIn()` hook
2. ✅ `lib/api/auth.ts` - `signIn()` API function
3. ✅ `lib/auth-store.ts` - State management
4. ✅ `lib/token-manager.ts` - Token storage

---

## Summary

The sign-in flow is **production-ready** with:

✅ Full API integration with URL-encoded OAuth2 format  
✅ Automatic token management (access + refresh)  
✅ Protected routes  
✅ Loading states and error handling  
✅ Toast notifications  
✅ Dashboard with logout  
✅ Token auto-refresh  
✅ Idle detection  
✅ Session persistence  

**User can now complete the full authentication journey!** 🎉

---

**Last Updated**: November 26, 2025  
**Status**: Production Ready ✅


