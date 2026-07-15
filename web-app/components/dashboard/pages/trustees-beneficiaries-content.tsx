"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { Spinner } from "@/components/ui/spinner";
import { useBeneficiaries, useDeleteBeneficiary } from "@/hooks/use-will";
import { contentFadeIn, staggerChildren, sectionFadeIn } from "@/components/dashboard/animation-variants";

export function TrusteesBeneficiariesContent() {
  const router = useRouter();
  const { data: beneficiariesResponse, isLoading } = useBeneficiaries();
  const { mutate: deleteBeneficiary, isPending: isDeleting, variables: deletingId } = useDeleteBeneficiary();

  const beneficiaries = beneficiariesResponse?.data ?? [];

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

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Spinner className="size-6" />
        </div>
      ) : beneficiaries.length > 0 ? (
        <motion.div variants={contentFadeIn} className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
          {beneficiaries.map((beneficiary, index) => (
            <motion.div
              key={beneficiary.id}
              variants={sectionFadeIn}
              custom={index}
              className="flex items-center justify-between py-3.5"
            >
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{beneficiary.fullName}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{beneficiary.email}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteBeneficiary(beneficiary.id)}
                disabled={isDeleting && deletingId === beneficiary.id}
                className="text-meristem-grey-400 hover:text-error disabled:opacity-50"
              >
                <Trash2 className="size-4" />
              </button>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.p variants={contentFadeIn} className="text-sm text-meristem-grey-400 dark:text-dark-200">
          You haven&apos;t added any beneficiaries yet.
        </motion.p>
      )}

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
