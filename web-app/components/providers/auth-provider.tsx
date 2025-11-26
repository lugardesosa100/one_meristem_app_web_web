"use client";

import { useTokenRefresh } from "@/hooks/use-token-refresh";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  useTokenRefresh({
    enabled: true,
    idleTimeout: 1000 * 60 * 15,
    refreshInterval: 1000 * 60 * 4,
  });

  return <>{children}</>;
}

