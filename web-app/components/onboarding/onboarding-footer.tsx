"use client";

import Link from "next/link";
import { motion } from "motion/react";

export function OnboardingFooter() {
  return (
    <motion.footer
      className="relative z-10 border-meristem-grey-200 dark:border-meristem-grey-700 bg-white dark:bg-[#181818]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <div className="mx-auto max-w-7xl px-6 py-4 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            Copyright 2025 @OneMeristem
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="text-sm font-medium text-[#00643C] hover:underline dark:text-[#009E5D]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-conditions"
              className="text-sm font-medium text-[#00643C] hover:underline dark:text-[#009E5D]"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
