import axios from "axios";
import { TokenManager } from "@/lib/token-manager";

const NOTIFICATION_BASE_URL =
  process.env.NEXT_PUBLIC_NOTIFICATION_API_BASE_URL ||
  `${process.env.NEXT_PUBLIC_API_BASE_URL}`.replace(/\/api\/?$/, "/api/notification/");

const notificationAxios = axios.create({
  baseURL: NOTIFICATION_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

notificationAxios.interceptors.request.use((config) => {
  const token = TokenManager.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Types ──────────────────────────────────────────────

interface RegisterDeviceTokenPayload {
  subscriptionId: string;
  deviceId: string;
}

interface RegisterDeviceTokenResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    status: boolean;
  };
  metadata: string;
}

export interface NotificationSetting {
  id: number;
  description: string;
  name: string;
  isEnabled: boolean;
}

export interface UserNotificationSetting {
  userId: number;
  settings: NotificationSetting[];
}

export interface NotificationSettingsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: NotificationSetting[];
  metadata: string;
}

export interface UserNotificationSettingsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: UserNotificationSetting;
  metadata: string;
}

export interface EditNotificationSettingsPayload {
  settings: { notificationSettingsId: number; isEnabled: boolean }[];
}

export interface NotificationMetadata {
  date: string;
  type: number;
  reference: string;
  description: string;
  fee: number;
  amount: number;
  status: string;
}

export interface NotificationItemData {
  id: number;
  title: string;
  body: string;
  metadata: NotificationMetadata;
  userId: number;
  read: boolean;
}

export interface GetNotificationsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: NotificationItemData[];
  metadata: string;
}

export interface NotificationPaginationParams {
  size: number;
  page: number;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
}

// ── API ────────────────────────────────────────────────

export const notificationApi = {
  registerDeviceToken: (payload: RegisterDeviceTokenPayload) =>
    notificationAxios.post<RegisterDeviceTokenResponse>(
      "users/token-register/one-signal",
      payload,
    ),

  updateDeviceToken: (payload: RegisterDeviceTokenPayload) =>
    notificationAxios.put<RegisterDeviceTokenResponse>(
      "users/token-register/one-signal",
      payload,
    ),

  /** Get all available notification settings */
  getNotificationSettings: () =>
    notificationAxios.get<NotificationSettingsResponse>(
      "users/notification-settings",
    ),

  /** Get current user's notification settings (enabled/disabled) */
  getUserNotificationSettings: () =>
    notificationAxios.get<UserNotificationSettingsResponse>(
      "users/user-notification-settings",
    ),

  /** Toggle notification settings on/off */
  editUserNotificationSettings: (payload: EditNotificationSettingsPayload) =>
    notificationAxios.put<UserNotificationSettingsResponse>(
      "users/user-notification-settings",
      payload,
    ),

  /** Get user notifications (paginated) */
  getNotifications: (params: NotificationPaginationParams) =>
    notificationAxios.get<GetNotificationsResponse>("notification", {
      params,
    }),
};
