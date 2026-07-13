"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { beneficiariesData } from "@/data/beneficiaries-mock-data";
import { contentFadeIn, staggerChildren, sectionFadeIn } from "@/components/dashboard/animation-variants";

export function TrusteesBeneficiariesContent() {
  const router = useRouter();

  return (
    <motion.div
      className="mx-auto flex w-full max-w-lg flex-col space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Beneficiaries" fallbackHref="/trustees" />
      </motion.div>

      <motion.div variants={contentFadeIn} className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
        {beneficiariesData.map((beneficiary, index) => (
          <motion.div key={beneficiary.id} variants={sectionFadeIn} custom={index} className="py-3.5">
            <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{beneficiary.name}</p>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{beneficiary.email}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <button
          type="button"
          onClick={() => router.push("/trustees/beneficiaries/add")}
          className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          Add New Beneficiary
        </button>
      </motion.div>
    </motion.div>
  );
}
