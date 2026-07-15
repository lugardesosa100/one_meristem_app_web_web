"use client";

import { ArrowLeft } from "lucide-react";

interface FlowBackButtonProps {
  onClick: () => void;
  className?: string;
}

export function FlowBackButton({ onClick, className = "mb-4" }: FlowBackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex size-9 items-center justify-center rounded-full bg-meristem-grey-75 text-meristem-grey-700 transition-colors hover:bg-meristem-grey-100 dark:bg-dark-600 dark:text-white dark:hover:bg-dark-500 ${className}`}
    >
      <ArrowLeft className="size-4" />
    </button>
  );
}
