# Dashboard Implementation Guide

This document provides a comprehensive overview of the dashboard system in the One Meristem App.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Subsidiaries](#subsidiaries)
- [Route Protection](#route-protection)
- [Components](#components)
- [Theming System](#theming-system)
- [Animations](#animations)
- [Adding New Pages](#adding-new-pages)
- [Adding a New Subsidiary](#adding-a-new-subsidiary)

---

## Overview

The dashboard is a multi-subsidiary platform that serves three Meristem business units:

| ID        | Name                          | Short Name | Primary Color |
| --------- | ----------------------------- | ---------- | ------------- |
| `msbl`    | Meristem Stockbrokers         | MSBL       | `#28b67a`     |
| `mwml`    | Meristem Wealth Management    | MWML       | `#9253a1`     |
| `trustees`| Meristem Trustees Limited     | MTL        | `#5091cd`     |

Each subsidiary has its own color scheme and navigation items, but shares the same layout and component structure.

---

## Architecture

```
app/
└── (dashboard)/
    ├── msbl/
    │   ├── layout.tsx      # Wraps with SubsidiaryProvider + DashboardLayout
    │   └── page.tsx        # Home page
    ├── mwml/
    │   ├── layout.tsx
    │   └── page.tsx
    └── trustees/
        ├── layout.tsx
        └── page.tsx

components/
├── dashboard/
│   ├── index.ts               # Barrel exports
│   ├── animation-variants.ts  # Motion animation configs
│   ├── dashboard-layout.tsx   # Main layout wrapper
│   ├── dashboard-header.tsx   # Top header component
│   ├── dashboard-sidebar.tsx  # Desktop sidebar navigation
│   ├── mobile-nav.tsx         # Mobile sheet navigation
│   └── pages/
│       ├── msbl-home.tsx      # MSBL homepage content
│       ├── mwml-home.tsx      # MWML homepage content
│       └── trustees-home.tsx  # Trustees homepage content
├── providers/
│   └── subsidiary-provider.tsx # Subsidiary context & CSS variables

lib/
├── config/
│   └── subsidiaries.ts        # Subsidiary configurations
├── types/
│   └── subsidiary.ts          # TypeScript types
└── middleware.ts              # Route protection
```

---

## Subsidiaries

### Configuration (`lib/config/subsidiaries.ts`)

Each subsidiary is defined with:

```typescript
interface SubsidiaryConfig {
  id: SubsidiaryId;              // "msbl" | "mwml" | "trustees"
  name: string;                  // Full company name
  shortName: string;             // Abbreviation
  description: string;           // Brief description
  colors: SubsidiaryColors;      // Theme colors
  navigationItems: NavigationItem[];
}
```

### Color System

Each subsidiary defines 6 colors:

| Property        | Usage                                    |
| --------------- | ---------------------------------------- |
| `primary`       | Main brand color                         |
| `primaryDark`   | Darker shade for hover states            |
| `accent`        | Light background for active items        |
| `accentDark`    | Dark mode accent background              |
| `background`    | Light mode background                    |
| `backgroundDark`| Dark mode background                     |

### Navigation Items

Each subsidiary has its own navigation menu defined in `navigationItems`:

```typescript
interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
}
```

---

## Route Protection

### Middleware (`middleware.ts`)

The middleware handles authentication and route protection:

**Public Routes** (accessible without authentication):
- `/sign-in`
- `/sign-up`
- `/forgot-password`
- `/password-reset-otp`
- `/set-password`
- `/account-created`

**Protected Routes** (require authentication):
- `/msbl/*`
- `/mwml/*`
- `/trustees/*`
- `/dashboard/*`

**Behavior:**
- Unauthenticated users accessing protected routes → Redirect to `/sign-in` with `callbackUrl`
- Authenticated users accessing public routes → Redirect to `/msbl` (default)
- `/dashboard` → Redirects to `/msbl`

**Token Detection:**
```typescript
function hasValidToken(request: NextRequest): boolean {
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;
  return !!(accessToken || refreshToken);
}
```

---

## Components

### DashboardLayout

The main layout wrapper that provides:
- `SidebarProvider` for sidebar state management
- `DashboardSidebar` (desktop navigation)
- `DashboardHeader` (top bar)
- Content area with animations
- Floating chat button

**Usage:**
```tsx
<DashboardLayout>
  {children}
</DashboardLayout>
```

### DashboardHeader

Features:
- Time-based greeting ("Good Morning/Afternoon/Evening")
- Market status indicator (Open/Closed based on trading hours)
- Notification bell with badge
- User avatar
- Mobile menu toggle

**Market Hours:**
- Open: Monday-Friday, 10:00 AM - 2:30 PM

### DashboardSidebar

Features:
- Company logo (theme-aware)
- Navigation menu with active state highlighting
- Sign out button
- Light/Dark mode toggle with sliding animation

**Active State Detection:**
```typescript
const isActive = (href: string) => {
  if (href === `/${subsidiary.id}`) {
    return pathname === href;
  }
  return pathname.startsWith(href);
};
```

### MobileNav

A sheet-based navigation for mobile devices with:
- Full-screen slide-out menu
- Same navigation items as desktop
- Theme toggle at bottom

---

## Theming System

### SubsidiaryProvider

Wraps dashboard pages and provides:

1. **Context**: Subsidiary configuration via `useSubsidiary()` hook
2. **CSS Variables**: Injected as inline styles

```tsx
<SubsidiaryProvider subsidiaryId="msbl">
  {/* Components can access subsidiary config and CSS variables */}
</SubsidiaryProvider>
```

### CSS Variables

The provider injects these CSS custom properties:

```css
--subsidiary-primary       /* Main brand color */
--subsidiary-primary-dark  /* Darker brand shade */
--subsidiary-accent        /* Light accent background */
--subsidiary-accent-dark   /* Dark mode accent */
```

### Using CSS Variables in Components

```tsx
className="bg-[var(--subsidiary-primary)]"
className="hover:bg-[var(--subsidiary-accent)]"
className="dark:bg-[var(--subsidiary-accent-dark)]/20"
```

### Theme Toggle

Uses `next-themes` with a sliding indicator animation:

```typescript
const themeToggleIndicator = {
  light: { x: 0, transition: { type: "spring", stiffness: 500, damping: 30 } },
  dark: { x: "100%", transition: { type: "spring", stiffness: 500, damping: 30 } },
};
```

---

## Animations

All animations are defined in `components/dashboard/animation-variants.ts`:

| Animation             | Usage                              |
| --------------------- | ---------------------------------- |
| `sidebarSlideIn`      | Sidebar entrance                   |
| `fadeInScale`         | General fade with scale            |
| `staggerChildren`     | Parent for staggered child items   |
| `navItemVariant`      | Navigation item entrance           |
| `headerSlideDown`     | Header entrance                    |
| `contentFadeIn`       | Main content area entrance         |
| `marketStatusPulse`   | Market open indicator pulse        |
| `themeToggleIndicator`| Light/dark toggle slider           |

**Usage with Motion:**
```tsx
import { motion } from "motion/react";
import { headerSlideDown } from "./animation-variants";

<motion.header {...headerSlideDown}>
  {/* content */}
</motion.header>
```

---

## Adding New Pages

### Step 1: Create the Page File

Create a new page in the appropriate subsidiary folder:

```tsx
// app/(dashboard)/msbl/wallet/page.tsx

import { WalletPage } from "@/components/dashboard/pages/msbl-wallet";

export default function Wallet() {
  return <WalletPage />;
}
```

### Step 2: Create the Page Component

```tsx
// components/dashboard/pages/msbl-wallet.tsx

"use client";

import { motion } from "motion/react";
import { contentFadeIn } from "../animation-variants";

export function WalletPage() {
  return (
    <motion.div {...contentFadeIn}>
      {/* Page content */}
    </motion.div>
  );
}
```

### Step 3: Ensure Navigation Item Exists

Verify the navigation item exists in `lib/config/subsidiaries.ts`:

```typescript
{ id: "wallet", label: "Wallet", href: "/msbl/wallet", icon: Wallet }
```

---

## Adding a New Subsidiary

### Step 1: Define Types

Add the new ID to `lib/types/subsidiary.ts`:

```typescript
export type SubsidiaryId = "msbl" | "mwml" | "trustees" | "newsubsidiary";
```

### Step 2: Add Configuration

Add config to `lib/config/subsidiaries.ts`:

```typescript
newsubsidiary: {
  id: "newsubsidiary",
  name: "New Subsidiary Name",
  shortName: "NSN",
  description: "Description of services",
  colors: {
    primary: "#hexcolor",
    primaryDark: "#hexcolor",
    accent: "#hexcolor",
    accentDark: "#hexcolor",
    background: "#ffffff",
    backgroundDark: "#1a1a1a",
  },
  navigationItems: [
    { id: "home", label: "Home", href: "/newsubsidiary", icon: Home },
    // ... more items
  ],
}
```

### Step 3: Update Path Detection

Update `getSubsidiaryFromPath` in `lib/config/subsidiaries.ts`:

```typescript
if (pathname.startsWith("/newsubsidiary")) return "newsubsidiary";
```

### Step 4: Create Route Structure

```
app/(dashboard)/newsubsidiary/
├── layout.tsx
└── page.tsx
```

**layout.tsx:**
```tsx
import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { ReactNode } from "react";

export default function NewSubsidiaryLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="newsubsidiary">
      <DashboardLayout>{children}</DashboardLayout>
    </SubsidiaryProvider>
  );
}
```

### Step 5: Update Middleware

Add to `PROTECTED_ROUTE_PREFIXES` in `middleware.ts`:

```typescript
const PROTECTED_ROUTE_PREFIXES = ["/msbl", "/mwml", "/trustees", "/newsubsidiary", "/dashboard"];
```

---

## Hydration Safety

Several components use `useSyncExternalStore` to prevent hydration mismatches:

```typescript
const emptySubscribe = () => () => {};

const mounted = useSyncExternalStore(
  emptySubscribe,
  () => true,  // Client snapshot
  () => false  // Server snapshot
);
```

This pattern ensures client-only features (like theme detection, time-based greetings) don't cause hydration errors.

---

## Key Dependencies

- `next-themes` - Theme management
- `motion/react` - Animations
- `lucide-react` - Icons
- `@/components/ui/sidebar` - Shadcn sidebar components
- `@/components/ui/sheet` - Shadcn sheet for mobile nav

---

## Quick Reference

| Task                          | Location                                    |
| ----------------------------- | ------------------------------------------- |
| Add navigation item           | `lib/config/subsidiaries.ts`                |
| Change subsidiary colors      | `lib/config/subsidiaries.ts`                |
| Modify header                 | `components/dashboard/dashboard-header.tsx` |
| Modify sidebar                | `components/dashboard/dashboard-sidebar.tsx`|
| Add new animation             | `components/dashboard/animation-variants.ts`|
| Update route protection       | `middleware.ts`                             |
| Access subsidiary in component| `useSubsidiary()` hook                      |

