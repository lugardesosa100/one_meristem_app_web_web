# Forgot Password Flow Documentation

## Overview

The forgot password flow has been fully integrated with the authentication system. It consists of three steps:

1. **Send OTP** - User enters email to receive password reset code
2. **Verify OTP** - User enters 4-digit code from email
3. **Set New Password** - User creates a new password

---

## Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    Forgot Password Flow                          │
└─────────────────────────────────────────────────────────────────┘

Step 1: Forgot Password (/forgot-password)
   ↓
   User enters email
   ↓
   POST /users/notification/otp (with onboarding token, otpType: 2)
   ↓
   Email stored in tempEmail (Zustand)
   ↓
   Navigate to /verify-otp

Step 2: Verify OTP (/verify-otp)
   ↓
   Display email from tempEmail
   ↓
   User enters 4-digit OTP
   ↓
   PUT /users/notification/otp/verify (with onboarding token)
   ↓
   Check data.status === true (API returns 200 even on error)
   ↓
   Navigate to /set-password

Step 3: Set New Password (/set-password)
   ↓
   Use email from tempEmail
   ↓
   User creates new password
   ↓
   PUT /users/base/set-password (with onboarding token)
   ↓
   Clear tempEmail
   ↓
   Show success toast
   ↓
   Navigate to /sign-in
```

---

## API Integration

### 1. Send Password Reset OTP

**Endpoint**: `POST /users/notification/otp`

**Authentication**: Requires onboarding token (automatically handled)

**Request**:

```json
{
  "otpType": 2,
  "recipient": "user@example.com",
  "messageMedium": 1
}
```

**Response (200)**:

```json
{
  "timestamp": "2025-11-26 08:42:33",
  "status": "200 OK",
  "message": "Otp sent to user@example.com",
  "data": {
    "message": "Successfully sent OTP",
    "recipient": "user@example.com",
    "timeToExpireInSeconds": 299
  }
}
```

**Error (400)**:

```json
{
  "date": "2025-11-26 08:44:22",
  "message": "Method Argument Not Valid...",
  "description": "uri=/api/users/notification/otp",
  "errors": ["otpType: Cannot be higher than 3"]
}
```

---

### 2. Verify Password Reset OTP

**Endpoint**: `PUT /users/notification/otp/verify`

**Authentication**: Requires onboarding token (automatically handled)

**Request**:

```json
{
  "otp": 3493,
  "otpType": 1,
  "recipient": "user@example.com"
}
```

**Response (200) - Success**:

```json
{
  "timestamp": "2025-11-26 09:20:39",
  "status": "200 OK",
  "message": "Otp request verification processed.",
  "data": {
    "status": true,
    "message": "OTP verified"
  }
}
```

**Response (200) - Error**:

```json
{
  "timestamp": "2025-11-26 09:26:14",
  "status": "200 OK",
  "message": "Otp request verification processed.",
  "data": {
    "status": false,
    "message": "OTP already used"
  }
}
```

**⚠️ Important**: The API returns HTTP 200 even on errors. You must check `data.status === true` to determine success.

---

### 3. Set New Password

**Endpoint**: `PUT /users/base/set-password`

**Authentication**: Requires onboarding token (automatically handled)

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

## Implementation Files

### API Functions (`lib/api/auth.ts`)

```typescript
// Send password reset OTP
authApi.sendPasswordResetOtp(payload: SendOtpPayload): Promise<SendOtpResponse>

// Verify password reset OTP
authApi.verifyPasswordResetOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse>

// Set password (already exists, used by both sign-up and forgot-password)
authApi.setPassword(payload: SetPasswordPayload): Promise<SetPasswordResponse>
```

### React Query Hooks (`hooks/use-auth.ts`)

```typescript
// Send OTP hook
const { mutate: sendOtp, isPending } = useSendPasswordResetOtp();

// Verify OTP hook
const { mutate: verifyOtp, isPending } = useVerifyPasswordResetOtp();

// Set password hook (already exists)
const { mutate: setPassword, isPending } = useSetPassword();
```

### Components

1. **`forgot-password-form.tsx`** - Collects email and sends OTP
2. **`verify-otp-page-content.tsx`** - Unified OTP page content (shared with sign-up flow)
3. **`verify-otp-form.tsx`** - Collects and verifies 4-digit OTP (shared with sign-up flow)
4. **`set-password-form.tsx`** - Collects new password (shared with sign-up flow)

---

## Usage Examples

### Step 1: Forgot Password Form

```typescript
import { useSendPasswordResetOtp } from "@/hooks/use-auth";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { mutate: sendOtp, isPending } = useSendPasswordResetOtp();

  const onSubmit = (data: { email: string }) => {
    sendOtp(
      { recipient: data.email },
      {
        onSuccess: () => {
          router.push("/verify-otp");
        },
      }
    );
  };

  // Email is automatically stored in tempEmail
  // Onboarding token is automatically fetched and attached
}
```

---

### Step 2: Password Reset OTP Form

```typescript
import { useVerifyPasswordResetOtp } from "@/hooks/use-auth";
import { useAuthStore } from "@/lib/auth-store";

export function PasswordResetOtpForm() {
  const router = useRouter();
  const { tempEmail } = useAuthStore();
  const { mutate: verifyOtp, isPending } = useVerifyPasswordResetOtp();

  const onSubmit = (data: { otp: string }) => {
    verifyOtp(
      {
        otp: data.otp,
        recipient: tempEmail!, // Email from previous step
      },
      {
        onSuccess: () => {
          router.push("/set-password");
        },
      }
    );
  };

  // Resend functionality
  const { mutate: resendOtp } = useSendPasswordResetOtp();
  const handleResend = () => {
    resendOtp({ recipient: tempEmail! });
  };
}
```

---

### Step 3: Set Password Form

```typescript
import { useSetPassword } from "@/hooks/use-auth";
import { useAuthStore } from "@/lib/auth-store";

export function SetPasswordForm() {
  const router = useRouter();
  const { tempEmail } = useAuthStore();
  const { mutate: setPassword, isPending } = useSetPassword();

  const onSubmit = (data: SetPasswordFormData) => {
    setPassword(
      {
        email: tempEmail!,
        password: data.password,
        confirmPassword: data.confirmPassword,
      },
      {
        onSuccess: () => {
          // tempEmail is automatically cleared
          router.push("/sign-in");
        },
      }
    );
  };
}
```

---

## Key Features

### ✅ Automatic Token Management

- Onboarding token automatically fetched before each request
- Token automatically attached to request headers
- Token validated and refreshed if expired

### ✅ State Management

- Email stored in `tempEmail` during the flow
- Persists across page refreshes (Zustand with persistence)
- Automatically cleared after successful password reset

### ✅ Error Handling

- All API errors caught and displayed as toast notifications
- Special handling for OTP verify endpoint (checks `data.status`)
- User-friendly error messages

### ✅ User Experience

- Loading states on all buttons
- Resend OTP functionality
- Email displayed on OTP page
- Form validation with Zod
- Animated UI transitions

### ✅ Security

- OTP expires in 5 minutes (299 seconds)
- Onboarding tokens used for unauthenticated requests
- Email validated at each step
- Redirects to proper page if state is missing

---

## State Flow

### Zustand Store (`tempEmail`)

```
┌─────────────────────────────────────────────────────────────┐
│                    tempEmail State Flow                      │
└─────────────────────────────────────────────────────────────┘

1. Forgot Password Form:
   - User enters email
   - API success → setTempEmail(email)

2. Password Reset OTP Page:
   - Check if tempEmail exists
   - Display tempEmail in UI
   - Use tempEmail for verification

3. Set Password Page:
   - Use tempEmail for password reset
   - API success → setTempEmail(null) ✓ Cleared
```

---

## Testing Checklist

- [ ] Enter email on forgot password page
- [ ] Check OTP sent toast appears
- [ ] Navigate to OTP page
- [ ] Verify email is displayed correctly
- [ ] Enter invalid OTP (error handling)
- [ ] Enter valid OTP
- [ ] Navigate to set password page
- [ ] Create new password
- [ ] Verify success toast appears
- [ ] Verify redirect to sign-in page
- [ ] Sign in with new credentials
- [ ] Test resend OTP functionality
- [ ] Test navigating directly to OTP page (should redirect)
- [ ] Test navigating directly to set password page (should redirect if no email)

---

## Error Scenarios

### Missing Email in Store

**When**: User navigates directly to OTP or set-password page

**Behavior**:

- Error toast: "Email not found. Please start the password reset process again."
- Redirect to `/forgot-password`

### OTP Already Used

**Response**:

```json
{
  "data": {
    "status": false,
    "message": "OTP already used"
  }
}
```

**Behavior**:

- Error toast: "OTP already used"
- User must request new OTP

### Invalid OTP

**Response**:

```json
{
  "data": {
    "status": false,
    "message": "Invalid OTP"
  }
}
```

**Behavior**:

- Error toast: "Invalid OTP"
- User can try again

### OTP Expired

**Expiry**: 299 seconds (approximately 5 minutes)

**Behavior**:

- Error toast with expiry message
- User must request new OTP using "Resend" button

---

## Implementation Highlights

### Special API Handling

The OTP verification endpoint returns `200 OK` even for errors. The implementation checks `data.status`:

```typescript
// In lib/api/auth.ts
async verifyPasswordResetOtp(payload: VerifyOtpPayload) {
  const response = await axiosInstance.put("users/notification/otp/verify", {
    otp: parseInt(payload.otp, 10),
    otpType: 1,
    recipient: payload.recipient,
  });

  // Check data.status since API returns 200 even on errors
  if (response.data.data.status === false) {
    throw new Error(response.data.data.message);
  }

  return response.data;
}
```

### Shared Set Password Component

The `set-password-form.tsx` component is used by both:

1. **Sign-up flow**: After creating account
2. **Forgot password flow**: After verifying OTP

It intelligently handles both flows using the same logic.

---

## Summary

The forgot password flow is fully integrated with:

✅ **Complete API integration** - All 3 endpoints integrated  
✅ **Automatic token management** - Onboarding tokens handled automatically  
✅ **State management** - Email persisted throughout flow  
✅ **Error handling** - Comprehensive error handling with user feedback  
✅ **Resend functionality** - Users can request new OTP  
✅ **Protection** - Redirects if state is missing  
✅ **User experience** - Loading states, toasts, and validations

---

**Last Updated**: December 18, 2025  
**Status**: Production Ready ✅
