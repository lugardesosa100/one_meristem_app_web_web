"use client";

import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import {
  useUserNotificationSettings,
  useToggleNotificationSetting,
} from "@/hooks/use-notifications";

interface NotificationSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationSettingsDialog({
  open,
  onOpenChange,
}: NotificationSettingsDialogProps) {
  const { data: userSettings, isLoading } = useUserNotificationSettings();
  const toggleMutation = useToggleNotificationSetting();

  const settings = userSettings?.settings ?? [];

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:w-[562px] sm:min-w-[562px] sm:max-w-[562px]">
        <SideDialogHeader>
          <SideDialogTitle>Notification Settings</SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-meristem-grey-400" />
            </div>
          ) : settings.length === 0 ? (
            <p className="py-8 text-center text-sm text-meristem-grey-400 dark:text-dark-200">
              No notification settings available.
            </p>
          ) : (
            <div className="flex flex-col">
              {settings.map((setting) => (
                <div
                  key={setting.id}
                  className="flex items-center justify-between border-b border-meristem-grey-150 py-4 last:border-b-0 dark:border-dark-500"
                >
                  <div className="min-w-0 flex-1 pr-4">
                    <p className="text-base font-normal text-meristem-grey-650 dark:text-dark-100">
                      {setting.name}
                    </p>

                  </div>
                  <Switch
                    checked={setting.isEnabled}
                    onCheckedChange={(checked) =>
                      toggleMutation.mutate({
                        notificationSettingsId: setting.id,
                        isEnabled: checked,
                      })
                    }
                    className="data-[state=checked]:bg-msbl-green-850"
                  />
                </div>
              ))}
            </div>
          )}
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
