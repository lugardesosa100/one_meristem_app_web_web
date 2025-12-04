"use client";

import { Bell, Menu, Clock } from "lucide-react";
import Image from "next/image";
import { motion } from "motion/react";
import { headerSlideDown, marketStatusPulse } from "./animation-variants";
import { useAuthStore } from "@/lib/auth-store";
import { useSidebar } from "@/components/ui/sidebar";
import { useSyncExternalStore, useCallback, useRef } from "react";

function getGreetingForHour(hour: number) {
  if (hour < 12) return { text: "Good Morning", emoji: "🌤️" };
  if (hour < 17) return { text: "Good Afternoon", emoji: "☀️" };
  return { text: "Good Evening", emoji: "🌙" };
}

const emptySubscribe = () => () => {};

function useGreeting() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return { text: "Hello", emoji: "👋" };
  }

  return getGreetingForHour(new Date().getHours());
}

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

function useMarketStatus() {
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

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function DashboardHeader() {
  const { user } = useAuthStore();
  const { toggleSidebar, isMobile } = useSidebar();
  const isMarketOpen = useMarketStatus();
  const greeting = useGreeting();

  const firstName = user?.firstName || "User";

  return (
    <motion.header
      className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-meristem-grey-200 bg-white px-4 dark:border-meristem-grey-800 dark:bg-[#0F0E13] lg:h-20 lg:px-8"
      {...headerSlideDown}
    >
      <div className="flex items-center gap-4">
        {isMobile && (
          <button
            onClick={toggleSidebar}
            className="flex size-10 items-center justify-center rounded-lg hover:bg-meristem-grey-100 dark:hover:bg-meristem-grey-800 lg:hidden"
            aria-label="Toggle menu"
          >
            <Menu className="size-6 text-meristem-grey-600 dark:text-meristem-grey-300" />
          </button>
        )}

        <div className="flex items-center gap-2">
          <h1 className="text-lg font-medium text-meristem-grey-700 dark:text-white lg:text-xl">
            {greeting.text}, {firstName}
          </h1>
          <span className="text-xl" role="img" aria-label="greeting">
            {greeting.emoji}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 lg:gap-6">
        <div className="flex items-center gap-2">
          {isMarketOpen ? (
            <>
              <motion.div
                className="flex size-6 items-center justify-center rounded-full bg-msbl-green-50 dark:bg-msbl-green/20"
                {...marketStatusPulse}
              >
                <Clock className="size-3.5 text-msbl-green" />
              </motion.div>
              <span className="text-sm font-medium text-msbl-green">
                Market Open
              </span>
            </>
          ) : (
            <>
              <div className="flex size-6 items-center justify-center rounded-full bg-error-50 dark:bg-error/20">
                <Clock className="size-3.5 text-error" />
              </div>
              <span className="text-sm font-medium text-error">
                Market Closed
              </span>
            </>
          )}
        </div>

        <button
          className="relative flex size-10 items-center justify-center rounded-full bg-meristem-green-50 dark:bg-meristem-green/20 lg:size-12"
          aria-label="Notifications"
        >
          <Bell className="size-5 text-meristem-green dark:text-[#009E5D] lg:size-6" />
          <span className="absolute right-1 top-1 flex size-3 items-center justify-center rounded-full bg-error lg:size-4">
            <span className="size-1.5 rounded-full bg-white lg:size-2" />
          </span>
        </button>

        <button className="flex items-center" aria-label="User menu">
          <div className="relative size-10 overflow-hidden rounded-full lg:size-12">
            <Image
              src="/images/default-avatar.png"
              alt="User avatar"
              fill
              className="object-cover"
            />
          </div>
        </button>
      </div>
    </motion.header>
  );
}
