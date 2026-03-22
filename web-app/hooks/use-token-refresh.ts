import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/store";
import { TokenManager } from "@/lib/token-manager";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIdleTimer } from "react-idle-timer";

interface UseTokenRefreshOptions {
  enabled?: boolean;
  idleTimeout?: number;
  warningTimeout?: number;
  refreshInterval?: number;
}

export const useTokenRefresh = ({
  enabled = true,
  idleTimeout = 1000 * 60 * 2,
  warningTimeout = 1000 * 60 * 1.5,
  refreshInterval = 1000 * 60 * 4,
}: UseTokenRefreshOptions = {}) => {
  const { isAuthenticated, isOnboarding, logout } = useAuthStore();
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingRef = useRef(false);

  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(30);

  const performLogout = useCallback(() => {
    TokenManager.clearAllTokens();
    logout();
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
  }, [logout]);

  const refreshToken = useCallback(async () => {
    if (isRefreshingRef.current) return;

    try {
      isRefreshingRef.current = true;

      if (isAuthenticated && !isOnboarding) {
        const hasRefreshToken = TokenManager.getRefreshToken();

        if (hasRefreshToken && TokenManager.isTokenExpired()) {
          await authApi.refreshToken();
        }
      } else if (isOnboarding) {
        if (TokenManager.isTokenExpired()) {
          await authApi.getOnboardingToken();
        }
      }
    } catch (error) {
      console.error("Token refresh failed:", error);

      if (isAuthenticated && !isOnboarding) {
        performLogout();
      }
    } finally {
      isRefreshingRef.current = false;
    }
  }, [isAuthenticated, isOnboarding, performLogout]);

  const scheduleTokenRefresh = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    refreshTimeoutRef.current = setTimeout(() => {
      refreshToken();
      scheduleTokenRefresh();
    }, refreshInterval);
  }, [refreshToken, refreshInterval]);

  const clearCountdown = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const startCountdown = useCallback(() => {
    const warningDuration = Math.floor((idleTimeout - warningTimeout) / 1000);
    setCountdown(warningDuration);
    setShowWarning(true);

    clearCountdown();
    countdownIntervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearCountdown();
          performLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [idleTimeout, warningTimeout, clearCountdown, performLogout]);

  const stayLoggedIn = useCallback(() => {
    setShowWarning(false);
    clearCountdown();
    setCountdown(30);
    if (isAuthenticated || isOnboarding) {
      refreshToken();
      scheduleTokenRefresh();
    }
  }, [
    isAuthenticated,
    isOnboarding,
    refreshToken,
    scheduleTokenRefresh,
    clearCountdown,
  ]);

  const onActive = useCallback(() => {
    if (!showWarning && enabled && (isAuthenticated || isOnboarding)) {
      refreshToken();
    }
  }, [showWarning, enabled, isAuthenticated, isOnboarding, refreshToken]);

  const onIdle = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    if (isAuthenticated && !isOnboarding) {
      performLogout();
    }
  }, [isAuthenticated, isOnboarding, performLogout]);

  const onPrompt = useCallback(() => {
    if (isAuthenticated && !isOnboarding) {
      startCountdown();
    }
  }, [isAuthenticated, isOnboarding, startCountdown]);

  const { getRemainingTime, getLastActiveTime, reset, activate } = useIdleTimer(
    {
      onActive,
      onIdle,
      onPrompt,
      timeout: idleTimeout,
      promptBeforeIdle: idleTimeout - warningTimeout,
      throttle: 500,
      disabled: !enabled || (!isAuthenticated && !isOnboarding),
    }
  );

  const handleStayLoggedIn = useCallback(() => {
    stayLoggedIn();
    reset();
    activate();
  }, [stayLoggedIn, reset, activate]);

  useEffect(() => {
    if (enabled && (isAuthenticated || isOnboarding)) {
      scheduleTokenRefresh();
    }

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      clearCountdown();
    };
  }, [
    enabled,
    isAuthenticated,
    isOnboarding,
    scheduleTokenRefresh,
    clearCountdown,
  ]);

  useEffect(() => {
    if (!isAuthenticated && !isOnboarding) {
      setShowWarning(false);
      clearCountdown();
    }
  }, [isAuthenticated, isOnboarding, clearCountdown]);

  return {
    refreshToken,
    getRemainingTime,
    getLastActiveTime,
    showWarning,
    countdown,
    handleStayLoggedIn,
    performLogout,
  };
};
