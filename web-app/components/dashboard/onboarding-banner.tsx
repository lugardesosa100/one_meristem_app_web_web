"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";

interface OnboardingBannerProps {
  title?: string;
  description?: string;
  buttonLabel?: string;
  onAction?: () => void;
}

export function OnboardingBanner({
  title = "Complete Your Onboarding",
  description = "Complete the next steps to fully activate your investment account",
  buttonLabel = "Next Step: Complete Biometrics Verification",
  onAction,
}: OnboardingBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl bg-error-75 px-5 py-5 dark:bg-error/10 lg:px-6 lg:py-6"
    >
      <h3 className="text-lg font-normal text-meristem-grey-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1 font-light text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
        {description}
      </p>
      <Button
        onClick={onAction}
        className="mt-4 w-full rounded-xl bg-error py-6 text-sm font-normal text-white hover:bg-error/90"
      >
        {buttonLabel}
      </Button>
    </motion.div>
  );
}
