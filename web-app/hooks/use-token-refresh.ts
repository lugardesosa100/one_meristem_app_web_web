import { useEffect, useCallback, useRef } from "react";
import { useIdleTimer } from "react-idle-timer";
import { TokenManager } from "@/lib/token-manager";
import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/auth-store";

interface UseTokenRefreshOptions {
  enabled?: boolean;
  idleTimeout?: number;
  refreshInterval?: number;
}

export const useTokenRefresh = ({
  enabled = true,
  idleTimeout = 1000 * 60 * 15,
  refreshInterval = 1000 * 60 * 4,
}: UseTokenRefreshOptions = {}) => {
  const { isAuthenticated, isOnboarding, logout } = useAuthStore();
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingRef = useRef(false);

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
        TokenManager.clearAllTokens();
        logout();
      }
    } finally {
      isRefreshingRef.current = false;
    }
  }, [isAuthenticated, isOnboarding, logout]);

  const scheduleTokenRefresh = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    refreshTimeoutRef.current = setTimeout(() => {
      refreshToken();
      scheduleTokenRefresh();
    }, refreshInterval);
  }, [refreshToken, refreshInterval]);

  const onActive = useCallback(() => {
    if (enabled && (isAuthenticated || isOnboarding)) {
      refreshToken();
    }
  }, [enabled, isAuthenticated, isOnboarding, refreshToken]);

  const onIdle = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  }, []);

  const { getRemainingTime, getLastActiveTime } = useIdleTimer({
    onActive,
    onIdle,
    timeout: idleTimeout,
    throttle: 500,
    disabled: !enabled || (!isAuthenticated && !isOnboarding),
  });

  useEffect(() => {
    if (enabled && (isAuthenticated || isOnboarding)) {
      scheduleTokenRefresh();
    }

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [enabled, isAuthenticated, isOnboarding, scheduleTokenRefresh]);

  return {
    refreshToken,
    getRemainingTime,
    getLastActiveTime,
  };
};
