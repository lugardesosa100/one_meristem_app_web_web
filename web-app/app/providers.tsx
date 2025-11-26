"use client";

import { ThemeProvider } from "next-themes";
import { ReactQueryProvider } from "@/lib/react-query";
import { AuthProvider } from "@/components/providers/auth-provider";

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
        <AuthProvider>{children}</AuthProvider>
      </ReactQueryProvider>
    </ThemeProvider>
  );
}
