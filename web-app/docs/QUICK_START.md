# Authentication Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Environment Setup

Create `.env.local` in the `web-app` directory:

```bash
NEXT_PUBLIC_API_BASE_URL=https://onemeristemdev.meristemng.com/api/
```

### Step 2: Installation

All dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### Step 3: Start Development Server

```bash
npm run dev
```

---

## 📝 Using Auth in Your Components

### Sign Up

```typescript
"use client";

import { useSignUp } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

export function SignUpForm() {
  const router = useRouter();
  const { mutate: signUp, isPending } = useSignUp();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    signUp(
      {
        email: formData.get("email") as string,
        firstName: formData.get("firstName") as string,
        lastName: formData.get("lastName") as string,
        phoneNumber: formData.get("phoneNumber") as string,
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
      <input name="email" type="email" required />
      <input name="firstName" required />
      <input name="lastName" required />
      <input name="phoneNumber" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Creating account..." : "Sign Up"}
      </button>
    </form>
  );
}
```

---

### Set Password

```typescript
"use client";

import { useSetPassword } from "@/hooks/use-auth";
import { useAuthStore } from "@/lib/auth-store";
import { useRouter } from "next/navigation";

export function SetPasswordForm() {
  const router = useRouter();
  const { tempEmail } = useAuthStore();
  const { mutate: setPassword, isPending } = useSetPassword();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    setPassword(
      {
        email: tempEmail!,
        password: formData.get("password") as string,
        confirmPassword: formData.get("confirmPassword") as string,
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
      <input name="password" type="password" required />
      <input name="confirmPassword" type="password" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Setting password..." : "Set Password"}
      </button>
    </form>
  );
}
```

---

### Sign In

```typescript
"use client";

import { useSignIn } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

export function SignInForm() {
  const router = useRouter();
  const { mutate: signIn, isPending } = useSignIn();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    signIn(
      {
        username: formData.get("email") as string,
        password: formData.get("password") as string,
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
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
```

---

### Protected Route

```typescript
"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedPage() {
  const { isAuthenticated, isTokenValid, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated || !isTokenValid) {
      router.push("/sign-in");
    }
  }, [isAuthenticated, isTokenValid, router]);

  if (!isAuthenticated) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Welcome, {user?.firstName}!</h1>
    </div>
  );
}
```

---

### Logout

```typescript
"use client";

import { useAuth } from "@/hooks/use-auth";

export function LogoutButton() {
  const { logout } = useAuth();

  return (
    <button onClick={logout}>
      Logout
    </button>
  );
}
```

---

## 🎯 Key Features

### ✅ Automatic Token Management
No need to manually handle tokens. The system automatically:
- Attaches tokens to API requests
- Refreshes tokens when they expire
- Clears tokens on logout

### ✅ Idle Detection
Monitors user activity and:
- Refreshes tokens every 4 minutes when user is active
- Stops refreshing after 15 minutes of inactivity
- Resumes refreshing when user becomes active again

### ✅ Error Handling
All errors are automatically:
- Caught and normalized
- Displayed as toast notifications
- Available for custom handling

### ✅ Type Safety
Full TypeScript support with:
- Type-safe API responses
- Typed state management
- IntelliSense support

---

## 🔒 Security Features

- **Secure Cookie Storage**: Tokens stored in HTTP-only cookies (when configured)
- **CSRF Protection**: SameSite cookie attribute
- **Token Expiry**: Automatic token expiry checking
- **Auto Logout**: Clears tokens and redirects on auth failure

---

## 🐛 Common Issues

### Issue: User logged out after page refresh
**Solution**: Ensure `.env.local` is created and server is restarted

### Issue: Token not refreshing
**Solution**: Verify `AuthProvider` is in `app/providers.tsx`

### Issue: API calls failing
**Solution**: Check browser console for errors and network tab for responses

---

## 📚 Full Documentation

For complete documentation, see [AUTH_IMPLEMENTATION.md](./AUTH_IMPLEMENTATION.md)

---

## 🆘 Need Help?

1. Check the [Troubleshooting](./AUTH_IMPLEMENTATION.md#troubleshooting) section
2. Review browser console for errors
3. Verify network requests in DevTools
4. Check token cookies in Application tab

---

**Happy Coding! 🎉**

