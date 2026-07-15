"use client";

import { motion } from "motion/react";
import { Plus, ArrowRight } from "lucide-react";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";

interface ActionCardProps {
  icon?: React.ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
}

export function ActionCard({
  icon,
  label,
  onClick,
  variant = "primary",
  className = "",
}: ActionCardProps) {
  const variantClasses = variant === "primary" 
    ? "bg-[var(--subsidiary-primary-dark)] text-white hover:shadow-md"
    : "bg-[var(--subsidiary-50)] text-[var(--subsidiary-700)] border border-[var(--subsidiary-200)] hover:bg-[var(--subsidiary-100)]";

  return (
    <motion.button
      onClick={onClick}
      className={`flex items-center justify-between gap-3 rounded-lg px-4 py-2.5 font-medium transition-all sm:gap-4 sm:px-5 sm:py-3 ${variantClasses} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex h-5 w-5 items-center justify-center rounded sm:h-6 sm:w-6">
          {icon || <Plus className="h-4 w-4 sm:h-5 sm:w-5" />}
        </div>
        <span className="text-xs sm:text-sm">{label}</span>
      </div>
      <ArrowRight className="h-3.5 w-3.5 opacity-60 transition-opacity sm:h-4 sm:w-4" />
    </motion.button>
  );
}
