"use client";

import { cn } from "@/lib/utils";

interface FormTabsProps {
  tabs: string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  disabled?: boolean;
  className?: string;
}

export function FormTabs({
  tabs,
  activeTab,
  onTabChange,
  disabled = false,
  className,
}: FormTabsProps) {
  return (
    <div
      className={cn(
        "inline-flex w-full rounded-lg border border-meristem-grey-75 bg-meristem-grey-75 p-1 dark:border-dark-500 dark:bg-dark-600",
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onTabChange(tab)}
          disabled={disabled}
          className={cn(
            "flex-1 rounded-md px-4 py-2 text-sm font-light transition-all",
            activeTab === tab
              ? "bg-neutral-50 border-neutral-50 text-meristem-grey-700 shadow-sm dark:bg-dark-700 dark:text-dark-50"
              : "text-meristem-grey-650 hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-dark-100"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
