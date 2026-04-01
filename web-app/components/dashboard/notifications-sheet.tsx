"use client";

import { useCallback, useMemo, useState, type ComponentType } from "react";
import {
  ArrowLeft,
  Banknote,
  Megaphone,
  PiggyBank,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  INITIAL_NOTIFICATIONS,
  NOTIFICATION_CATEGORIES,
  type NotificationCategoryId,
  type NotificationItem,
} from "@/data/notifications-mock-data";

type InboxTab = "all" | "unread";

const categoryIcons: Record<
  NotificationCategoryId,
  ComponentType<{ className?: string }>
> = {
  general: SlidersHorizontal,
  investments: Banknote,
  savings: PiggyBank,
  wallet: Wallet,
};

const categoryLabels: Record<NotificationCategoryId, string> =
  NOTIFICATION_CATEGORIES.reduce(
    (acc, { id, label }) => ({ ...acc, [id]: label }),
    {} as Record<NotificationCategoryId, string>,
  );

function cloneNotifications(items: NotificationItem[]) {
  return items.map((n) => ({ ...n }));
}

interface NotificationsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationsSheet({
  open,
  onOpenChange,
}: NotificationsSheetProps) {
  const [items, setItems] = useState<NotificationItem[]>(() =>
    cloneNotifications(INITIAL_NOTIFICATIONS),
  );
  const [tab, setTab] = useState<InboxTab>("all");
  const [category, setCategory] = useState<NotificationCategoryId>("general");

  const unreadByCategory = useMemo(() => {
    const map = new Map<NotificationCategoryId, number>();
    for (const id of NOTIFICATION_CATEGORIES.map((c) => c.id)) {
      map.set(id, 0);
    }
    for (const n of items) {
      if (!n.read) {
        map.set(n.category, (map.get(n.category) ?? 0) + 1);
      }
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((n) => {
      if (n.category !== category) return false;
      if (tab === "unread" && n.read) return false;
      return true;
    });
  }, [items, category, tab]);

  const markAllAsRead = useCallback(() => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const refresh = useCallback(() => {
    setItems(cloneNotifications(INITIAL_NOTIFICATIONS));
  }, []);

  const sectionTitle = `${categoryLabels[category]} Notifications`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        showCloseButton={false}
        side="right"
        className={cn(
          "gap-0 p-0",
          "rounded-tl-[32px] border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-800",
          "h-full w-[min(100vw,562px)]! max-w-[min(100vw,562px)]! lg:w-[562px]! lg:min-w-[562px]! lg:max-w-[562px]!",
        )}
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">Notifications</SheetTitle>
        <div className="flex h-full flex-col px-[32px] pt-[56px] pb-[40px]">
          <header className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500"
              aria-label="Close notifications"
            >
              <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>
            <div className="mt-[32px] flex items-center justify-between gap-3">
              <h2 className="font-sans text-[24px] font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                Notifications
              </h2>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={refresh}
                  className="flex size-10 items-center justify-center rounded-full border border-meristem-grey-200 bg-transparent text-meristem-grey-600 transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:text-dark-100 dark:hover:bg-dark-600"
                  aria-label="Refresh notifications"
                >
                  <RotateCcw className="size-[18px]" />
                </button>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center rounded-full border border-meristem-grey-200 bg-transparent text-meristem-grey-600 transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:text-dark-100 dark:hover:bg-dark-600"
                  aria-label="Notification settings"
                >
                  <Settings className="size-[18px]" />
                </button>
              </div>
            </div>
            <div
              className="mt-[20px] h-px shrink-0 bg-meristem-grey-150 dark:bg-dark-500"
              aria-hidden
            />
          </header>

          <div className="shrink-0 pt-[28px]">
            <div className="flex gap-8">
              <button
                type="button"
                onClick={() => setTab("all")}
                className={cn(
                  "relative pb-3 text-sm font-medium transition-colors",
                  tab === "all"
                    ? "text-msbl-green dark:text-dark-green-100"
                    : "text-meristem-grey-400 dark:text-dark-200",
                )}
              >
                All Notifications
                {tab === "all" ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-msbl-green dark:bg-dark-green-100" />
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => setTab("unread")}
                className={cn(
                  "relative pb-3 text-sm font-medium transition-colors",
                  tab === "unread"
                    ? "text-msbl-green dark:text-dark-green-100"
                    : "text-meristem-grey-400 dark:text-dark-200",
                )}
              >
                Unread
                {tab === "unread" ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-msbl-green dark:bg-dark-green-100" />
                ) : null}
              </button>
            </div>
          </div>

          <div className="mt-[28px] shrink-0">
            <div className="grid w-full grid-flow-row gap-2 grid-cols-[repeat(auto-fill,minmax(158px,158px))]">
              {NOTIFICATION_CATEGORIES.map(({ id }) => {
                const Icon = categoryIcons[id];
                const unread = unreadByCategory.get(id) ?? 0;
                const active = category === id;
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => setCategory(id)}
                    className={cn(
                      "relative flex h-12 w-full min-w-0 items-center gap-3 rounded-[8px] py-[12px] pl-[16px] pr-3 text-left text-sm font-normal text-meristem-grey-275 transition-colors dark:text-dark-200",
                      active
                        ? "bg-[#E5EFEB] dark:bg-msbl-green/15"
                        : "bg-meristem-grey-75 dark:bg-dark-600",
                    )}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white dark:bg-dark-650">
                      <Icon className="size-[18px] text-meristem-grey-275 dark:text-dark-200" />
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      {categoryLabels[id]}
                      {unread > 0 ? ` (${unread})` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="shrink-0 pt-4">
            <h3 className="text-sm font-medium text-meristem-grey-500 dark:text-dark-100">
              {sectionTitle}
            </h3>
            <div className="mt-3 h-px bg-meristem-grey-150 dark:bg-dark-500" />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto py-6">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-2 pt-4 text-center">
                <div className="flex size-[88px] items-center justify-center rounded-full bg-meristem-grey-350 dark:bg-dark-550">
                  <Megaphone className="size-10 text-meristem-grey-400 dark:text-dark-200" />
                </div>
                <p className="mt-5 max-w-[240px] text-sm text-meristem-grey-400 dark:text-dark-200">
                  You have no pending notification
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {filtered.map((n) => (
                  <li key={n.id}>
                    <article className="rounded-xl border border-meristem-grey-150 bg-white p-4 dark:border-dark-500 dark:bg-dark-550">
                      <div className="flex gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-meristem-grey-100 dark:bg-dark-700">
                          {(() => {
                            const C = categoryIcons[n.category];
                            return (
                              <C className="size-5 text-meristem-grey-500 dark:text-dark-200" />
                            );
                          })()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold text-meristem-grey-700 dark:text-dark-100">
                              {n.title}
                            </h4>
                            <time
                              className="shrink-0 text-xs text-meristem-grey-400 dark:text-dark-200"
                              dateTime={n.timeLabel}
                            >
                              {n.timeLabel}
                            </time>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-meristem-grey-500 dark:text-dark-200">
                            {n.body}
                          </p>
                        </div>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <footer className="shrink-0 border-t border-meristem-grey-150 pt-4 dark:border-dark-500">
            <button
              type="button"
              onClick={markAllAsRead}
              className="h-12 w-full rounded-xl bg-msbl-green-850 text-sm font-normal text-white shadow-sm transition-colors hover:bg-msbl-green-700 disabled:opacity-50 dark:bg-msbl-green-850 dark:text-white dark:hover:bg-msbl-green-700"
            >
              Mark All As Read
            </button>
          </footer>
        </div>
      </SheetContent>
    </Sheet>
  );
}
