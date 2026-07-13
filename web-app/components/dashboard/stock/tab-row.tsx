"use client";

import { cn } from "@/lib/utils";

export function TabRow<T extends string>({
  tabs,
  active,
  onChange,
  className,
  bordered = true,
  stretch = false,
}: {
  tabs: readonly { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
  className?: string;
  bordered?: boolean;
  stretch?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-5 overflow-x-auto",
        bordered && "border-b border-meristem-grey-150 dark:border-dark-500",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            "-mb-px border-b-2 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
            stretch ? "flex-1 text-center" : "shrink-0",
            active === tab.id
              ? "border-[var(--subsidiary-primary)] text-meristem-grey-700 dark:text-white"
              : "border-transparent text-meristem-grey-300 hover:text-meristem-grey-500 dark:text-dark-200 dark:hover:text-dark-100"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
