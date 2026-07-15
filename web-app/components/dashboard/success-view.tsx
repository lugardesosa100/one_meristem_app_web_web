"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import { cn } from "@/lib/utils";

/* ── Types ── */

export interface SuccessViewAction {
  label: string;
  onClick: () => void;
  /** "primary" = filled dark button, "secondary" = text-only link */
  variant?: "primary" | "secondary";
  /** Optional icon rendered before the label */
  icon?: React.ReactNode;
}

export interface SuccessViewProps {
  /** Heading text */
  title?: string;
  /** Description paragraph (can include ReactNode for inline formatting) */
  description?: React.ReactNode;
  /** Action buttons rendered below the description */
  actions?: SuccessViewAction[];
}

/* ── Component ── */

export function SuccessView({
  title = "Success",
  description,
  actions = [],
}: SuccessViewProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div
          className={cn(
            "flex min-h-full flex-col justify-center",
            "px-6 pb-6 pt-14",
          )}
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative size-[240px] shrink-0">
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ rotate: 360 }}
                transition={successCheckBackgroundSpinTransition}
              >
                <Image
                  src="/svgs/success-check-background.svg"
                  alt=""
                  width={240}
                  height={240}
                  className="size-[240px] max-w-none object-contain"
                />
              </motion.div>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <Image
                  src="/images/congrats-confetti.png"
                  alt=""
                  width={112}
                  height={112}
                  className="relative z-10 size-[112px] object-contain"
                />
              </div>
            </div>

            <h3 className="mt-5 font-sans text-lg sm:text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {title}
            </h3>
            {description && (
              <p className="mt-2 max-w-sm font-sans text-sm sm:text-base font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {actions.length > 0 && (
        <div className="shrink-0 px-6 pb-10 pt-2 flex flex-col gap-3">
          {actions.map((action) =>
            action.variant === "secondary" ? (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="flex w-full items-center justify-center gap-2 py-2 text-sm font-normal text-meristem-grey-600 transition-colors hover:text-meristem-grey-800 dark:text-dark-200 dark:hover:text-dark-100"
              >
                {action.icon}
                {action.label}
              </button>
            ) : (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className={cn(
                  "h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white",
                  "bg-dark-750 transition-colors hover:bg-meristem-grey-900",
                  "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                )}
              >
                {action.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
