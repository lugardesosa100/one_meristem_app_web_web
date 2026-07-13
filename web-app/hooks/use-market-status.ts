"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

function calculateMarketStatus() {
  const now = new Date();
  const day = now.getDay();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentTime = hours * 60 + minutes;

  const marketOpen = 10 * 60;
  const marketClose = 14 * 60 + 30;

  const isWeekday = day >= 1 && day <= 5;
  const isDuringTradingHours =
    currentTime >= marketOpen && currentTime <= marketClose;

  return isWeekday && isDuringTradingHours;
}

export function useMarketStatus() {
  const listeners = useRef(new Set<() => void>());
  const cachedStatus = useRef(false);

  const subscribe = useCallback((callback: () => void) => {
    listeners.current.add(callback);

    const interval = setInterval(() => {
      const newStatus = calculateMarketStatus();
      if (newStatus !== cachedStatus.current) {
        cachedStatus.current = newStatus;
        listeners.current.forEach((listener) => listener());
      }
    }, 60000);


    return () => {
      listeners.current.delete(callback);
      clearInterval(interval);
    };
  }, []);

  const getSnapshot = useCallback(() => {
    cachedStatus.current = calculateMarketStatus();
    return cachedStatus.current;
  }, []);

  const getServerSnapshot = useCallback(() => false, []);

  return true;
  // return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
