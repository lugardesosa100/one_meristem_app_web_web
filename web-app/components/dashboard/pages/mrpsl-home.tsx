"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { OnboardingBanner, useOnboardingBannerVisible } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import { MRPSLNewApplicationFlow } from "@/components/dashboard/mrpsl-new-application-flow";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

function EmptyApplicationsIllustration() {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto"
    >
      {/* Back page */}
      <rect x="18" y="14" width="38" height="48" rx="4" fill="#E5E7EB" className="dark:fill-meristem-grey-600" />
      {/* Middle page */}
      <rect x="14" y="18" width="38" height="48" rx="4" fill="#F3F4F6" className="dark:fill-meristem-grey-700" />
      {/* Front page */}
      <rect x="10" y="22" width="38" height="48" rx="4" fill="white" stroke="#E5E7EB" strokeWidth="1.5" className="dark:fill-dark-700 dark:stroke-meristem-grey-600" />
      {/* Lines on front page */}
      <rect x="18" y="34" width="22" height="2.5" rx="1.25" fill="#E5E7EB" className="dark:fill-meristem-grey-600" />
      <rect x="18" y="41" width="16" height="2.5" rx="1.25" fill="#E5E7EB" className="dark:fill-meristem-grey-600" />
      <rect x="18" y="48" width="19" height="2.5" rx="1.25" fill="#E5E7EB" className="dark:fill-meristem-grey-600" />
      {/* Fold corner on front page */}
      <path d="M38 22 L48 32 L38 32 Z" fill="#FBB255" opacity="0.3" />
      <path d="M38 22 L48 32" stroke="#FBB255" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}

export function MRPSLHomeContent() {
  const [flowOpen, setFlowOpen] = useState(false);
  const showOnboardingBanner = useOnboardingBannerVisible();

  return (
    <>
    <MRPSLNewApplicationFlow open={flowOpen} onOpenChange={setFlowOpen} />
    <motion.div
      className="space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      {/* Banners */}
      <motion.div variants={contentFadeIn}>
        <BannersLayout>
          {showOnboardingBanner && (
            <BannerItem>
              <OnboardingBanner />
            </BannerItem>
          )}
          <BannerItem>
            <InvestmentStyleBanner />
          </BannerItem>
        </BannersLayout>
      </motion.div>

      {/* Get Started */}
      <motion.div variants={contentFadeIn} className="space-y-4">
        <div>
          <h2 className="text-base font-medium text-dark-750 dark:text-white">
            Get Started
          </h2>
          <p className="text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            Manage your Probate &amp; Registrars applications
          </p>
        </div>

        {/* Empty state — left-aligned, width mirrors the left banner column */}
        <div className="w-full lg:w-[72%]">
          <div className="flex flex-col items-center justify-center gap-5 py-10 sm:py-16">
            <EmptyApplicationsIllustration />

            <div className="space-y-1 text-center">
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                No applications yet
              </p>
              <p className="max-w-[260px] text-xs font-light leading-relaxed text-meristem-grey-400 dark:text-meristem-grey-300">
                Start your first probate application to begin managing and transferring assets.
              </p>
            </div>

            <button
              onClick={() => setFlowOpen(true)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-dark-750 px-6 py-3 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 dark:bg-white dark:text-dark-750 dark:hover:bg-meristem-grey-100"
            >
              <Plus className="size-4" />
              New Application
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
    </>
  );
}
