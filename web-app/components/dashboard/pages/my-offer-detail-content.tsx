"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { AddUnitsFlow } from "@/components/dashboard/offers/add-units-flow";
import type { MyOfferRecord } from "@/data/my-offers-mock-data";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

interface MyOfferDetailContentProps {
  offer: MyOfferRecord;
}

export function MyOfferDetailContent({ offer }: MyOfferDetailContentProps) {
  const [addUnitsOpen, setAddUnitsOpen] = useState(false);

  return (
    <motion.div
      className="mx-auto w-full max-w-md space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="My Offer" fallbackHref="/msbl/offers" />
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex flex-col items-center gap-2">
        <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
          <Image src={offer.logo} alt={offer.symbol} width={48} height={48} className="size-full object-contain" />
        </div>
        <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">{offer.symbol}</p>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Public Offer</p>
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="rounded-xl bg-meristem-grey-75 px-4 dark:bg-dark-600"
      >
        <div className="flex items-center justify-between py-3.5">
          <div>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Total Value</p>
            <p className="mt-0.5 text-lg font-semibold text-meristem-grey-700 dark:text-white">
              ₦{offer.totalValue.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <span className="rounded-full bg-msbl-green-25 px-3 py-1 text-xs font-medium text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green">
            {offer.status}
          </span>
        </div>

        <div className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
          <DetailRow label="Value of shares/amount paid" value={`₦${offer.valuePaid.toLocaleString("en-NG")}`} />
          <DetailRow label="Name" value={offer.name} />
          <DetailRow label="Customer type" value={offer.customerType} />
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <Button
          onClick={() => setAddUnitsOpen(true)}
          className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          Add Units
        </Button>
      </motion.div>

      <AddUnitsFlow offer={offer} open={addUnitsOpen} onOpenChange={setAddUnitsOpen} />
    </motion.div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-xs text-meristem-grey-400 dark:text-dark-200">{label}</span>
      <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</span>
    </div>
  );
}
