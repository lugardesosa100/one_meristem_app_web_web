"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { WebSocketClient } from "@/lib/websocket";
import { useAuthStore } from "@/store";

interface UseWebSocketOptions {
  /** WebSocket URL. If not provided, uses NEXT_PUBLIC_WS_URL env variable */
  url?: string;
  /** Whether to connect automatically (default: true) */
  enabled?: boolean;
  /** Event handlers mapped by event type */
  events?: Record<string, (data: unknown) => void>;
  /** Query keys to invalidate when specific events arrive */
  invalidateOnEvent?: Record<string, readonly unknown[][]>;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { url, enabled = true, events, invalidateOnEvent } = options;
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const clientRef = useRef<WebSocketClient | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const wsUrl =
    url || process.env.NEXT_PUBLIC_WS_URL || "";

  const send = useCallback((data: unknown) => {
    clientRef.current?.send(data);
  }, []);

  useEffect(() => {
    if (!enabled || !isAuthenticated || !wsUrl) return;

    const client = new WebSocketClient(wsUrl);
    clientRef.current = client;

    const unsubscribers: (() => void)[] = [];

    // Track connection state
    unsubscribers.push(
      client.on("__ws:connected", () => setIsConnected(true))
    );
    unsubscribers.push(
      client.on("__ws:disconnected", () => setIsConnected(false))
    );

    // Register event handlers
    if (events) {
      for (const [event, handler] of Object.entries(events)) {
        unsubscribers.push(client.on(event, handler));
      }
    }

    // Auto-invalidate react-query caches on events
    if (invalidateOnEvent) {
      for (const [event, queryKeys] of Object.entries(invalidateOnEvent)) {
        unsubscribers.push(
          client.on(event, () => {
            queryKeys.forEach((key) => {
              queryClient.invalidateQueries({ queryKey: key });
            });
          })
        );
      }
    }

    client.connect();

    return () => {
      unsubscribers.forEach((unsub) => unsub());
      client.disconnect();
      clientRef.current = null;
      setIsConnected(false);
    };
  }, [enabled, isAuthenticated, wsUrl, queryClient, events, invalidateOnEvent]);

  return { isConnected, send };
}
