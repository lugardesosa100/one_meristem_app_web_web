"use client";

import {
  CollapsibleCard,
  ExistingCustomerCard,
} from "@/components/ui/action-cards";
import {
  CookieSettings,
  useCookieConsent,
} from "@/components/ui/cookie-settings";
import {
  logoReveal,
  questionBarReveal,
  cardsGridReveal,
} from "@/components/onboarding/animation-variants";
import { UserRound, Users } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";

export function CustomerPreferencePage() {
  const { showCookieSettings, setShowCookieSettings } = useCookieConsent();

  return (
    <div className="flex flex-1 flex-col items-center px-5 py-8 sm:px-10 lg:px-16 lg:py-10">
      <motion.div className="self-start" {...logoReveal}>
        <Image
          src="/svgs/one-meristem-logo.svg"
          alt="Meristem"
          width={160}
          height={42}
          className="onboarding-brand-logo"
          priority
        />
      </motion.div>

      <div className="flex w-full mt-10 sm:mt-[25vh] max-w-7xl flex-col items-center gap-5 sm:gap-8">
        <motion.div
          className="w-full rounded bg-neutral-800/30 px-6 py-3 backdrop-blur-sm sm:px-8 sm:py-3.5"
          {...questionBarReveal}
        >
          <p className="text-sm font-regular text-neutral-800 sm:text-base">
            What would you like to do today?
          </p>
        </motion.div>

        {/* Cards */}
        <motion.div
          className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
          {...cardsGridReveal}
        >
          <CollapsibleCard
            title="Create Profile"
            options={[
              {
                label: "Individual",
                href: "/sign-up?type=individual",
                icon: <UserRound className="size-4" />,
              },
              {
                label: "Joint",
                href: "/joint-account",
                icon: <Users className="size-4" />,
              },
            ]}
          />
          <CollapsibleCard
            title="Login to Account"
            options={[
              {
                label: "Individual",
                href: "/sign-in",
                icon: <UserRound className="size-4" />,
              },
              {
                label: "Joint",
                href: "/sign-in?type=joint",
                icon: <Users className="size-4" />,
              },
            ]}
          />
          <ExistingCustomerCard
            title="Existing Customer"
            options={[
              {
                label: "MeriTrade",
                href: "/existing-customer?platform=meritrade",
              },
              {
                label: "WealthBuddy",
                href: "/existing-customer?platform=wealthbuddy",
              },
            ]}
          />
        </motion.div>
      </div>

      <CookieSettings
        open={showCookieSettings}
        onOpenChange={setShowCookieSettings}
      />
    </div>
  );
}
