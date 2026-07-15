"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface MsblActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
  showDivider?: boolean;
}

export function MsblActionButton({
  icon,
  label,
  onClick,
  className = "",
  showDivider = false,
}: MsblActionButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col cursor-pointer items-center justify-center gap-2 bg-white p-4 text-center transition-colors dark:bg-dark-700",
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
    >
      {showDivider && (
        <span
          aria-hidden
          className="absolute inset-y-4 right-0 w-px bg-meristem-grey-150 dark:bg-dark-500"
        />
      )}
      <span className="flex size-10 items-center justify-center rounded-lg bg-[#F7F7F7] text-meristem-grey-700 transition-colors group-hover:bg-[#16A34A] group-hover:text-white dark:bg-dark-600 dark:text-dark-100">
        {icon}
      </span>
      <span className="text-sm font-medium text-meristem-grey-700 dark:text-dark-100">
        {label}
      </span>
    </motion.button>
  );
}
