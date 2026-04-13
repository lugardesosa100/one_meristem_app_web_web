"use client";

import { AuthProvider } from "@/components/providers/auth-provider";
import { OneSignalProvider } from "@/components/providers/onesignal-provider";
import { Toaster } from "@/components/ui/sonner";
import { ReactQueryProvider } from "@/lib/react-query";
import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="meristem-theme"
      disableTransitionOnChange={false}
    >
      <ReactQueryProvider>
        <AuthProvider>
          <OneSignalProvider>{children}</OneSignalProvider>
        </AuthProvider>
        <Toaster expand visibleToasts={9} position="top-center" richColors />
      </ReactQueryProvider>
    </ThemeProvider>
  );
}
