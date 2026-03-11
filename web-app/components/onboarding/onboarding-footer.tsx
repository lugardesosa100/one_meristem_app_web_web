"use client";

import { footerReveal } from "@/components/onboarding/animation-variants";
import { motion } from "motion/react";
import Link from "next/link";

interface OnboardingFooterProps {
  variant?: "default" | "overlay";
}

export function OnboardingFooter({ variant = "default" }: OnboardingFooterProps) {
  const isOverlay = variant === "overlay";

  return (
    <motion.footer
      className={`relative rounded-md z-10 ${
        isOverlay
          ? "bg-neutral-800/30 backdrop-blur-sm"
          : "border-meristem-grey-200 bg-white dark:border-meristem-grey-700 dark:bg-dark-700"
      }`}
      {...footerReveal}
    >
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-2 sm:gap-4 sm:flex-row">
          <p
            className={`text-xs sm:text-sm ${
              isOverlay
                ? "text-neutral-800"
                : "text-meristem-grey-400 dark:text-meristem-grey-300"
            }`}
          >
            Copyright 2025 @OneMeristem
          </p>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/privacy-policy"
              className={`text-xs sm:text-sm font-medium hover:underline ${
                isOverlay
                  ? "text-neutral-800"
                  : "text-meristem-green dark:text-dark-green-200"
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-conditions"
              className={`text-xs sm:text-sm font-medium hover:underline ${
                isOverlay
                  ? "text-neutral-800"
                  : "text-meristem-green dark:text-dark-green-200"
              }`}
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
