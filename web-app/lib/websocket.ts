import { TokenManager } from "./token-manager";

type MessageHandler = (data: unknown) => void;

interface WebSocketOptions {
  /** Auto-reconnect on disconnect (default: true) */
  reconnect?: boolean;
  /** Max reconnect attempts (default: 5) */
  maxRetries?: number;
  /** Base delay between retries in ms (default: 1000). Uses exponential backoff. */
  retryDelay?: number;
  /** Send auth token on connect (default: true) */
  authenticate?: boolean;
}

const DEFAULT_OPTIONS: Required<WebSocketOptions> = {
  reconnect: true,
  maxRetries: 5,
  retryDelay: 1000,
  authenticate: true,
};

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private options: Required<WebSocketOptions>;
  private retryCount = 0;
  private retryTimeout: ReturnType<typeof setTimeout> | null = null;
  private handlers = new Map<string, Set<MessageHandler>>();
  private globalHandlers = new Set<MessageHandler>();
  private intentionallyClosed = false;

  constructor(url: string, options?: WebSocketOptions) {
    this.url = url;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.intentionallyClosed = false;

    let connectUrl = this.url;
    if (this.options.authenticate) {
      const token = TokenManager.getAccessToken();
      if (token) {
        const separator = connectUrl.includes("?") ? "&" : "?";
        connectUrl = `${connectUrl}${separator}token=${token}`;
      }
    }

    this.ws = new WebSocket(connectUrl);

    this.ws.onopen = () => {
      this.retryCount = 0;
      this.emit("__ws:connected", null);
    };

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data as string);
        const eventType = data.type || data.event;

        // Notify global handlers
        this.globalHandlers.forEach((handler) => handler(data));

        // Notify topic-specific handlers
        if (eventType && this.handlers.has(eventType)) {
          this.handlers.get(eventType)!.forEach((handler) => handler(data));
        }
      } catch {
        // Non-JSON message, pass raw to global handlers
        this.globalHandlers.forEach((handler) => handler(event.data));
      }
    };

    this.ws.onclose = () => {
      this.emit("__ws:disconnected", null);
      if (!this.intentionallyClosed && this.options.reconnect) {
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = () => {
      this.emit("__ws:error", null);
    };
  }

  disconnect(): void {
    this.intentionallyClosed = true;
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
      this.retryTimeout = null;
    }
    this.ws?.close();
    this.ws = null;
    this.retryCount = 0;
  }

  /** Subscribe to a specific event/topic */
  on(event: string, handler: MessageHandler): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);

    return () => {
      this.handlers.get(event)?.delete(handler);
      if (this.handlers.get(event)?.size === 0) {
        this.handlers.delete(event);
      }
    };
  }

  /** Subscribe to all incoming messages */
  onMessage(handler: MessageHandler): () => void {
    this.globalHandlers.add(handler);
    return () => {
      this.globalHandlers.delete(handler);
    };
  }

  /** Send a message to the server */
  send(data: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private emit(event: string, data: unknown): void {
    this.handlers.get(event)?.forEach((handler) => handler(data));
  }

  private scheduleReconnect(): void {
    if (this.retryCount >= this.options.maxRetries) {
      this.emit("__ws:max_retries", null);
      return;
    }

    const delay = this.options.retryDelay * Math.pow(2, this.retryCount);
    this.retryCount++;

    this.retryTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }
}
