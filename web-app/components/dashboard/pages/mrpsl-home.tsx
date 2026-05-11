"use client";

import { motion } from "motion/react";
import { OnboardingBanner } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

export function MRPSLHomeContent() {
  return (
    <motion.div
      className="space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <BannersLayout>
          <BannerItem>
            <OnboardingBanner />
          </BannerItem>
          <BannerItem>
            <InvestmentStyleBanner />
          </BannerItem>
        </BannersLayout>
      </motion.div>
    </motion.div>
  );
}
