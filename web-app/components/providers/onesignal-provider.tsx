"use client";

import { useEffect } from "react";
import OneSignal from "react-onesignal";

let isOneSignalInitialized = false;

export function OneSignalProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (isOneSignalInitialized) return;
    if (typeof window === "undefined") return;

    // Only initialize on the deployment domain, skip localhost
    const hostname = window.location.hostname;
    if (hostname === "localhost" || hostname === "127.0.0.1") return;

    const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
    if (!appId) {
      console.warn("[OneSignal] NEXT_PUBLIC_ONESIGNAL_APP_ID is not set");
      return;
    }

    isOneSignalInitialized = true;

    OneSignal.init({
      appId,
    }).then(() => {
      console.log("[OneSignal] Initialized successfully");
    }).catch((err) => {
      console.error("[OneSignal] Initialization failed:", err);
      isOneSignalInitialized = false;
    });
  }, []);

  return <>{children}</>;
}
