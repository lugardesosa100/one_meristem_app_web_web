"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface WealthActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "outline";
  color?: string;
  className?: string;
}

export function WealthActionButton({
  icon,
  label,
  onClick,
  variant = "primary",
  color,
  className = "",
}: WealthActionButtonProps) {
  const baseStyles =
    "flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-normal transition-all";

  const variantStyles = {
    primary: "text-white shadow-sm hover:shadow-md",
    secondary: "text-white shadow-sm hover:shadow-md",
    outline:
      "border border-meristem-grey-200 text-meristem-grey-700 hover:bg-meristem-grey-75 dark:border-dark-300 dark:text-dark-100 dark:hover:bg-dark-400",
  };

  return (
    <motion.button
      onClick={onClick}
      className={cn(baseStyles, variantStyles[variant], className)}
      style={
        variant !== "outline" && color
          ? { backgroundColor: color }
          : undefined
      }
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
    >
      <span className="flex h-5 w-5 items-center justify-center">{icon}</span>
      <span>{label}</span>
    </motion.button>
  );
}
