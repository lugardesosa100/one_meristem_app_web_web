"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { Client, IMessage } from "@stomp/stompjs";
import { SmileIdWebSocketData } from "@/lib/api/auth";
import { TokenManager } from "@/lib/token-manager";

interface UseSmileIdWebSocketOptions {
  jobId: string | null;
  onMessage: (data: SmileIdWebSocketData) => void;
  onError?: (error: unknown) => void;
}

export function useSmileIdWebSocket({ jobId, onMessage, onError }: UseSmileIdWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const isWaiting = jobId !== null;
  const clientRef = useRef<Client | null>(null);
  const callbacksRef = useRef({ onMessage, onError });

  useEffect(() => {
    callbacksRef.current = { onMessage, onError };
  });

  const disconnect = useCallback(() => {
    if (clientRef.current?.active) {
      clientRef.current.deactivate();
      clientRef.current = null;
    }
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!jobId) return;

    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    // Convert http(s) URL to ws(s) URL
    // Spring STOMP typically uses /websocket suffix for raw WebSocket connections
    const wsUrl = baseUrl
      .replace(/\/api\/?$/, "")
      .replace(/^http/, "ws") + "/api/users/ws/websocket";

    const token = TokenManager.getOnboardingToken();
    const brokerURL = wsUrl;
    // const brokerURL = token ? `${wsUrl}?token=${token}` : wsUrl;

    console.log("[SmileID WS] Connecting to:", brokerURL);
    console.log("[SmileID WS] Subscribing to:", `/topic/smile-id/${jobId}`);

    const client = new Client({
      brokerURL,
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      debug: (str) => {
        console.log("[STOMP]", str);
      },
      onConnect: () => {
        setIsConnected(true);

        client.subscribe(`/topic/smile-id/${jobId}`, (message: IMessage) => {
          try {
            console.log("[SmileID WS] Raw message:", message.body);
            const data: SmileIdWebSocketData = JSON.parse(message.body);
            console.log("[SmileID WS] Parsed data:", data);
            callbacksRef.current.onMessage(data);
          } catch (err) {
            console.error("[SmileID WS] Parse error:", err);
            callbacksRef.current.onError?.(err);
          }
        });
      },
      onStompError: (frame) => {
        callbacksRef.current.onError?.(
          new Error(frame.headers["message"] || "STOMP connection error")
        );
      },
      onDisconnect: () => {
        setIsConnected(false);
      },
      onWebSocketError: (event) => {
        callbacksRef.current.onError?.(event);
      },
    });

    clientRef.current = client;
    client.activate();

    const timeout = setTimeout(() => {
      console.log("[SmileID WS] Timed out after 5 minutes");
      if (client.active) {
        client.deactivate();
      }
      clientRef.current = null;
      setIsConnected(false);
      callbacksRef.current.onError?.(new Error("Verification timed out. Please try again."));
    }, 5 * 60 * 1000);

    return () => {
      clearTimeout(timeout);
      if (client.active) {
        client.deactivate();
      }
      clientRef.current = null;
      setIsConnected(false);
    };
  }, [jobId]);

  return { isConnected, isWaiting, disconnect };
}
