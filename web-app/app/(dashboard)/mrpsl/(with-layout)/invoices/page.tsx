"use client";

import { motion } from "motion/react";
import { FileText } from "lucide-react";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

export default function InvoicesPage() {
  return (
    <motion.div
      className="space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <h1 className="text-lg font-medium text-meristem-grey-700 dark:text-white">
          Invoices
        </h1>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          View and manage your invoices
        </p>
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white py-16 dark:border-meristem-grey-700 dark:bg-dark-700"
      >
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#FFF6E6] dark:bg-[#FBB255]/10">
          <FileText className="size-7 text-[#FBB255]" />
        </div>
        <p className="text-sm font-medium text-meristem-grey-600 dark:text-white">
          No invoices yet
        </p>
        <p className="mt-1 max-w-xs text-center text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Your invoices will appear here once they are generated.
        </p>
      </motion.div>
    </motion.div>
  );
}
