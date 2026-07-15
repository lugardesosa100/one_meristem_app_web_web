"use client";

import { useEffect, useRef } from "react";
import OneSignal from "react-onesignal";
import Cookies from "js-cookie";
import { useAuthStore } from "@/store";
import { notificationApi } from "@/lib/api/notification";

let oneSignalReady = false;
let initFailed = false;
let initPromise: Promise<void> | null = null;

const DEVICE_ID_KEY = "onesignal_device_id";

function isIndexedDBAvailable(): boolean {
  try {
    if (!window.indexedDB) return false;
    // Attempt a test open to check if IndexedDB is actually functional
    const testReq = window.indexedDB.open("__onesignal_idb_test__");
    testReq.onsuccess = () => {
      testReq.result.close();
      window.indexedDB.deleteDatabase("__onesignal_idb_test__");
    };
    testReq.onerror = () => {};
    return true;
  } catch {
    return false;
  }
}

function getDeviceId(): string {
  let deviceId = Cookies.get(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    Cookies.set(DEVICE_ID_KEY, deviceId, { path: "/", expires: 365 });
  }
  return deviceId;
}

async function ensureOneSignalInit(appId: string) {
  if (oneSignalReady) return;
  if (initFailed) return;
  if (initPromise) return initPromise;

  if (!isIndexedDBAvailable()) {
    console.warn("[OneSignal] IndexedDB unavailable — skipping init. Try clearing site data and reopening the page.");
    initFailed = true;
    return;
  }

  initPromise = OneSignal.init({
    appId,
    allowLocalhostAsSecureOrigin: true,
  }).then(() => {
    oneSignalReady = true;
    console.log("[OneSignal] Initialized successfully");
  }).catch((err) => {
    initFailed = true;
    initPromise = null;
    console.warn("[OneSignal] Init failed (IndexedDB issue?), push notifications disabled:", err);
  });

  return initPromise;
}

async function registerDevice() {
  try {
    const subscriptionId = OneSignal.User.PushSubscription.id;
    if (!subscriptionId) {
      console.log("[OneSignal] No subscription ID yet, skipping registration");
      return;
    }

    const deviceId = getDeviceId();
    console.log("[OneSignal] Registering device:", { subscriptionId, deviceId });

    await notificationApi.registerDeviceToken({ subscriptionId, deviceId });
    console.log("[OneSignal] Device registered with backend");
  } catch (error: unknown) {
    if (error && typeof error === "object" && "response" in error) {
      const axiosErr = error as { response?: { status: number; data: unknown } };
      console.error("[OneSignal] Registration failed:", axiosErr.response?.status, axiosErr.response?.data);
    } else {
      console.error("[OneSignal] Failed to register device:", error);
    }
  }
}

export function OneSignalProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const listenerAdded = useRef(false);

  // Initialize OneSignal once
  useEffect(() => {
    if (typeof window === "undefined") return;

    const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
    if (!appId) {
      console.warn("[OneSignal] NEXT_PUBLIC_ONESIGNAL_APP_ID is not set");
      return;
    }

    ensureOneSignalInit(appId).then(() => {
      if (!listenerAdded.current) {
        listenerAdded.current = true;
        OneSignal.User.PushSubscription.addEventListener("change", (event) => {
          console.log("[OneSignal] Subscription changed:", event);
          if (event.current.id && useAuthStore.getState().isAuthenticated) {
            registerDevice();
          }
        });
      }
    }).catch((err) => {
      console.error("[OneSignal] Init error:", err);
    });
  }, []);

  // Register with backend when authenticated
  useEffect(() => {
    if (!isAuthenticated || !oneSignalReady) return;
    registerDevice();
  }, [isAuthenticated]);

  return <>{children}</>;
}
