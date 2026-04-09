"use client";

import type { ReactNode } from "react";

interface SavingsAction {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}

interface SavingsActionCardProps {
  actions: SavingsAction[];
}

export function SavingsActionCard({ actions }: SavingsActionCardProps) {
  return (
    <div className="flex items-center rounded-xl border-4 border-meristem-grey-550 dark:border-dark-500">
      {actions.map((action, index) => (
        <div key={action.label} className="flex flex-1 items-center">
          <button
            type="button"
            onClick={action.onClick}
            className="flex flex-1 flex-col items-center gap-2 py-3 text-meristem-grey-400 transition-colors hover:bg-meristem-grey-50 dark:text-dark-100 dark:hover:bg-dark-600"
          >
            <div className="flex size-10 items-center justify-center rounded-full border border-meristem-grey-550 dark:border-dark-500">
              {action.icon}
            </div>
            <span className="text-sm font-normal">{action.label}</span>
          </button>
          {index < actions.length - 1 && (
            <div className="h-10 w-px bg-meristem-grey-550 dark:bg-dark-500" />
          )}
        </div>
      ))}
    </div>
  );
}
