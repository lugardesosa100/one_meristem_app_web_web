"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Home,
  LineChart,
  Building2,
  Landmark,
  Lightbulb,
  Layers,
  Car,
  PiggyBank,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { assetCategories } from "@/components/dashboard/trustees/asset-form-data";
import type { AssetCategory } from "@/components/dashboard/trustees/types";
import { contentFadeIn, staggerChildren, sectionFadeIn } from "@/components/dashboard/animation-variants";

const CATEGORY_ICONS: Record<AssetCategory, LucideIcon> = {
  real_estate: Home,
  public_equities: LineChart,
  private_equities: Building2,
  fixed_income: Landmark,
  intellectual_property: Lightbulb,
  alternate_assets: Layers,
  personal_assets: Car,
  pension: PiggyBank,
  life_insurance: ShieldCheck,
  cash: Wallet,
};

export function TrusteesAssetsContent() {
  const router = useRouter();

  return (
    <motion.div
      className="w-full space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Add Asset" fallbackHref="/trustees/assets" />
      </motion.div>

      <motion.div variants={contentFadeIn} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {assetCategories.map((category, index) => {
          const Icon = CATEGORY_ICONS[category.id];
          return (
            <motion.button
              key={category.id}
              variants={sectionFadeIn}
              custom={index}
              type="button"
              onClick={() => router.push(`/trustees/assets/add/${category.id}`)}
              className="text-left"
            >
              <div className="flex items-center gap-3 rounded-xl border border-meristem-grey-150 bg-white p-4 transition-colors hover:border-meristem-grey-300 dark:border-dark-500 dark:bg-dark-750 dark:hover:border-dark-300">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-meristem-grey-75 text-meristem-grey-600 dark:bg-dark-600 dark:text-dark-100">
                  <Icon className="size-5" />
                </div>
                <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                  {category.label}
                </span>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
