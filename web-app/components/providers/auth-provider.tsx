"use client";

import { useTokenRefresh } from "@/hooks/use-token-refresh";
import { IdleTimeoutDialog } from "./idle-timeout-dialog";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { showWarning, countdown, handleStayLoggedIn, performLogout } =
    useTokenRefresh({
      enabled: true,
      idleTimeout: 1000 * 60 * 2,
      warningTimeout: 1000 * 60 * 1.5,
      refreshInterval: 1000 * 60 * 4,
    });

  return (
    <>
      {children}
      <IdleTimeoutDialog
        open={showWarning}
        countdown={countdown}
        onStayLoggedIn={handleStayLoggedIn}
        onLogout={performLogout}
      />
    </>
  );
}
