"use client";

import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { RegistrarIcon } from "@/components/svgs";
import { OnboardingBanner } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import {
  contentFadeIn,
  staggerChildren,
  cardStaggerItem,
} from "@/components/dashboard/animation-variants";

const services = [
  {
    id: "probate-shares",
    title: "Probate & Shares Transmission",
    description:
      "Transfer ownership of the rightful beneficiaries after probate approval.",
  },
  {
    id: "registrars",
    title: "Registrars Services",
    description:
      "Access services provided by share registrars for managing and updating stock records.",
  },
  {
    id: "dividend",
    title: "Dividend Management",
    description:
      "Claim, update, or redirect dividend payments associated with the shares.",
  },
  {
    id: "kyc",
    title: "KYC Update",
    description:
      "Update shareholder information to meet verification and regulatory requirements.",
  },
  {
    id: "mandate",
    title: "Mandate Management",
    description:
      "Set or update instructions for how shares and related transactions are handled.",
  },
];

export function MRPSLHomeContent() {
  return (
    <motion.div
      className="space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      {/* Banners */}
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

      {/* Services */}
      <motion.div variants={contentFadeIn} className="space-y-4">
        <div>
          <h2 className="text-base font-medium text-meristem-grey-700 dark:text-white">
            Get Started
          </h2>
          <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
            Manage your Probate &amp; Registrars applications
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((service, index) => (
            <motion.button
              key={service.id}
              variants={cardStaggerItem}
              custom={index}
              className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-[#FBB255]/50 hover:bg-[#FFF6E6]/40 dark:border-meristem-grey-700 dark:bg-dark-700 dark:hover:border-[#FBB255]/40 dark:hover:bg-[#FBB255]/5"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FFF6E6] dark:bg-[#FBB255]/10">
                <RegistrarIcon size={22} color="#FBB255" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                  {service.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs font-light leading-relaxed text-meristem-grey-400 dark:text-meristem-grey-300">
                  {service.description}
                </p>
              </div>
              <ChevronRight className="size-4 shrink-0 text-meristem-grey-400 dark:text-meristem-grey-500" />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
