import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  notificationApi,
  type NotificationSetting,
} from "@/lib/api/notification";

const NOTIFICATION_SETTINGS_KEY = ["notification-settings"] as const;
const USER_NOTIFICATION_SETTINGS_KEY = ["user-notification-settings"] as const;
const NOTIFICATIONS_KEY = ["notifications"] as const;

const PAGE_SIZE = 10;

/** Fetch all available notification settings (call on login) */
export function useNotificationSettings() {
  return useQuery({
    queryKey: NOTIFICATION_SETTINGS_KEY,
    queryFn: async () => {
      const { data } = await notificationApi.getNotificationSettings();
      return data.data;
    },
  });
}

/** Fetch current user's notification settings (enabled/disabled) */
export function useUserNotificationSettings() {
  return useQuery({
    queryKey: USER_NOTIFICATION_SETTINGS_KEY,
    queryFn: async () => {
      const { data } = await notificationApi.getUserNotificationSettings();
      return data.data;
    },
  });
}

/** Toggle a notification setting on/off */
export function useToggleNotificationSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      notificationSettingsId,
      isEnabled,
    }: {
      notificationSettingsId: number;
      isEnabled: boolean;
    }) => {
      const { data } = await notificationApi.editUserNotificationSettings({
        settings: [{ notificationSettingsId, isEnabled }],
      });
      return data.data;
    },
    onMutate: async ({ notificationSettingsId, isEnabled }) => {
      await queryClient.cancelQueries({ queryKey: USER_NOTIFICATION_SETTINGS_KEY });

      const previous = queryClient.getQueryData(USER_NOTIFICATION_SETTINGS_KEY);

      queryClient.setQueryData(
        USER_NOTIFICATION_SETTINGS_KEY,
        (old: { userId: number; settings: NotificationSetting[] } | undefined) => {
          if (!old) return old;
          return {
            ...old,
            settings: old.settings.map((s) =>
              s.id === notificationSettingsId ? { ...s, isEnabled } : s,
            ),
          };
        },
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(USER_NOTIFICATION_SETTINGS_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: USER_NOTIFICATION_SETTINGS_KEY });
    },
  });
}

/** Fetch notifications with infinite scroll */
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: async ({ pageParam = 0 }) => {
      const { data } = await notificationApi.getNotifications({
        size: PAGE_SIZE,
        page: pageParam,
        sortBy: "createdDate",
        sortOrder: "DESC",
      });
      return { items: data.data, page: pageParam };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.items.length < PAGE_SIZE) return undefined;
      return lastPage.page + 1;
    },
  });
}

export function useInvalidateNotifications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
}
