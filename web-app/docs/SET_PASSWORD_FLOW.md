# Set Password Flow Documentation

## Overview

The set password page is a shared component used by both the **Sign-Up** flow and the **Forgot Password** flow. The system intelligently determines which API to call based on the `passwordFlowType` stored in the auth store.

---

## Two Flows, One Page

### 1. Sign-Up Flow → Set Password

```
/sign-up → Enter BVN → Populate Data → Create Account → Send Email OTP → /verify-otp → Verify Email → /set-password → Set Initial Password → /sign-in
```

**OTP API**: `POST /users/notification/otp` (otpType: 1)
**Verify API**: `PUT /users/notification/otp/verify` (otpType: 1)
**Set Password API**: `PUT /users/base/set-password`

### 2. Forgot Password Flow → Reset Password

```
/forgot-password → Send OTP → /verify-otp → Verify OTP → /set-password → Reset Password → /sign-in
```

**OTP API**: `POST /users/notification/otp` (otpType: 2)
**Verify API**: `PUT /users/notification/otp/verify` (otpType: 2)
**Reset Password API**: `PUT /users/base/password-reset`

---

## How Flow Detection Works

### State Tracking (`lib/auth-store.ts`)

```typescript
type PasswordFlowType = "signup" | "forgot-password" | null;

interface AuthState {
  tempEmail: string | null;
  passwordFlowType: PasswordFlowType;
  // ...
}
```

### Flow Type Assignment

#### Sign-Up Flow

When user successfully signs up:

```typescript
// In useSignUp hook
onSuccess: (data) => {
  setTempEmail(data.data.email);
  setPasswordFlowType("signup"); // ← Mark as signup flow
};
```

#### Forgot Password Flow

When user requests password reset OTP:

```typescript
// In useSendPasswordResetOtp hook
onSuccess: (data) => {
  setTempEmail(data.data.recipient);
  setPasswordFlowType("forgot-password"); // ← Mark as forgot password flow
};
```

---

## API Endpoints

### 1. Set Password (Sign-Up Flow)

**Endpoint**: `PUT /users/base/set-password`

**Request**:

```json
{
  "email": "user@example.com",
  "password": "NewPassword@123",
  "confirmPassword": "NewPassword@123"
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

---

### 2. Password Reset (Forgot Password Flow)

**Endpoint**: `PUT /users/base/password-reset`

**Request**:

```json
{
  "recipient": "user@example.com",
  "password": "NewPassword@123",
  "confirmPassword": "NewPassword@123"
}
```

**Response (200)**:

```json
{
  "timestamp": "2025-06-24 15:24:37",
  "status": "200",
  "message": "Successful",
  "data": {
    "message": "Password reset successful",
    "success": true
  }
}
```

**Error (400)**:

```json
{
  "date": "2025-11-26 04:31:09",
  "message": "Error message",
  "description": "uri=/api/users/base/password-reset",
  "errors": []
}
```

---

## Implementation

### Set Password Form (`components/onboarding/set-password-form.tsx`)

```typescript
export function SetPasswordForm() {
  const { tempEmail, passwordFlowType } = useAuthStore();
  const { mutate: setPassword, isPending: isSettingPassword } =
    useSetPassword();
  const { mutate: resetPassword, isPending: isResettingPassword } =
    useResetPassword();

  const isForgotPasswordFlow = passwordFlowType === "forgot-password";

  const onSubmit = (data: SetPasswordFormValues) => {
    if (isForgotPasswordFlow) {
      // Forgot Password Flow → Use password-reset endpoint
      resetPassword({
        recipient: tempEmail,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
    } else {
      // Sign-Up Flow → Use set-password endpoint
      setPassword({
        email: tempEmail,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
    }
  };
}
```

---

### Set Password Page (`app/(onboarding)/set-password/page.tsx`)

The page displays different content based on the flow:

| Property         | Sign-Up Flow                                 | Forgot Password Flow                     |
| ---------------- | -------------------------------------------- | ---------------------------------------- |
| **Heading**      | "Set Your Password"                          | "Reset Your Password"                    |
| **Subheading**   | "Secure your account with a strong password" | "Create a new password for your account" |
| **Button Text**  | "Create Your Password"                       | "Reset Password"                         |
| **Loading Text** | "Setting Password..."                        | "Resetting Password..."                  |

---

## Hooks

### `useSetPassword()` - Sign-Up Flow

```typescript
const { mutate: setPassword, isPending } = useSetPassword();

setPassword({
  email: tempEmail,
  password: "Password@123",
  confirmPassword: "Password@123",
});
```

### `useResetPassword()` - Forgot Password Flow

```typescript
const { mutate: resetPassword, isPending } = useResetPassword();

resetPassword({
  recipient: tempEmail,
  password: "Password@123",
  confirmPassword: "Password@123",
});
```

---

## State Cleanup

After successful password set/reset:

```typescript
// Both hooks call clearPasswordFlow()
clearPasswordFlow: () =>
  set({
    tempEmail: null,
    passwordFlowType: null,
  });
```

This ensures:

- ✅ Email is cleared
- ✅ Flow type is reset
- ✅ User can't accidentally reuse the page

---

## Route Protection

The set password page is protected:

```typescript
// In page.tsx
useEffect(() => {
  if (!tempEmail || !passwordFlowType) {
    router.push("/sign-up");
  }
}, [tempEmail, passwordFlowType, router]);
```

If someone navigates directly to `/set-password` without going through the proper flow, they're redirected to `/sign-up`.

---

## Testing

### Test Sign-Up Flow

1. Go to `/sign-up`
2. Enter BVN (11 digits) → User data populated
3. Complete form and submit
4. **Verify**: Account created
5. **Verify**: OTP sent to email
6. **Verify**: Navigate to `/verify-otp`
7. **Verify**: Heading says "Verify Your Email"
8. Enter OTP
9. **Verify**: Navigate to `/set-password`
10. **Verify**: Heading says "Set Your Password"
11. **Verify**: Button says "Create Your Password"
12. Set password
13. **Verify**: API call to `PUT /users/base/set-password`
14. **Verify**: Navigate to `/sign-in`

### Test Forgot Password Flow

1. Go to `/forgot-password`
2. Enter email
3. Receive OTP
4. **Verify**: Navigate to `/verify-otp`
5. **Verify**: Heading says "Password Reset"
6. Enter OTP
7. **Verify**: Navigate to `/set-password`
8. **Verify**: Heading says "Reset Your Password"
9. **Verify**: Button says "Reset Password"
10. Reset password
11. **Verify**: API call to `PUT /users/base/password-reset`
12. **Verify**: Navigate to `/sign-in`

### Test Direct Navigation

1. Clear auth state
2. Navigate directly to `/set-password`
3. **Verify**: Redirected to `/sign-up`

---

## Flow Comparison

| Aspect           | Sign-Up Flow               | Forgot Password Flow         |
| ---------------- | -------------------------- | ---------------------------- |
| **Entry Point**  | `/sign-up`                 | `/forgot-password`           |
| **Prerequisite** | Create account             | Verify OTP                   |
| **Flow Type**    | `"signup"`                 | `"forgot-password"`          |
| **API Endpoint** | `/users/base/set-password` | `/users/base/password-reset` |
| **Email Field**  | `email`                    | `recipient`                  |
| **Purpose**      | Initial password creation  | Password recovery            |

---

## Files Modified

### New Files

- `docs/SET_PASSWORD_FLOW.md` - This documentation

### Modified Files

1. **`lib/auth-store.ts`**

   - Added `PasswordFlowType` type
   - Added `passwordFlowType` state
   - Added `setPasswordFlowType()` action
   - Added `clearPasswordFlow()` action
   - Updated `logout()` to clear flow type
   - Updated persistence to include flow type

2. **`lib/api/auth.ts`**

   - Added `PasswordResetPayload` interface
   - Added `PasswordResetResponse` interface
   - Added `resetPassword()` API function

3. **`hooks/use-auth.ts`**

   - Updated `useSignUp()` to set flow type to `"signup"`
   - Updated `useSendPasswordResetOtp()` to set flow type to `"forgot-password"`
   - Updated `useSetPassword()` to use `clearPasswordFlow()`
   - Added `useResetPassword()` hook

4. **`components/onboarding/set-password-form.tsx`**

   - Added flow detection
   - Conditional API call based on flow
   - Dynamic button text

5. **`app/(onboarding)/set-password/page.tsx`**
   - Made client component
   - Added flow-based content
   - Added route protection

---

## Summary

The set password implementation provides:

✅ **Shared component** for both sign-up and forgot-password flows  
✅ **Intelligent flow detection** via `passwordFlowType` state  
✅ **Correct API routing** based on flow type  
✅ **Dynamic UI** that reflects the current flow  
✅ **Route protection** against direct access  
✅ **Clean state management** with automatic cleanup  
✅ **Type safety** with TypeScript  
✅ **Zero code duplication**

---

**Last Updated**: December 18, 2025  
**Status**: Production Ready ✅
