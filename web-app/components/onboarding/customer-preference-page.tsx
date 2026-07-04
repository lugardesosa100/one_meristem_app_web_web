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
import { SelectSignupServicesModal } from "@/components/onboarding/select-signup-services-modal";
import { SignupPermissionsConsentModal } from "@/components/onboarding/signup-permissions-consent-modal";
import { useAuthStore, type SignupConsent } from "@/store";
import { UserRound, Users } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type CreateProfileStep = "closed" | "services" | "consent";

export function CustomerPreferencePage() {
  const router = useRouter();
  const { showCookieSettings, setShowCookieSettings } = useCookieConsent();
  const setSignUpSubsidiary = useAuthStore((state) => state.setSignUpSubsidiary);
  const setSignupConsent = useAuthStore((state) => state.setSignupConsent);
  const clearPasswordFlow = useAuthStore((state) => state.clearPasswordFlow);

  const [createProfileStep, setCreateProfileStep] = useState<CreateProfileStep>("closed");
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [existingCustomerConsentOpen, setExistingCustomerConsentOpen] = useState(false);
  const [pendingExistingCustomerHref, setPendingExistingCustomerHref] = useState<string | null>(null);

  // Landing here means starting (or restarting) an onboarding flow — clear any
  // leftover contact details, BVN, process key, or prior service/consent
  // selections from a previous session for privacy/security.
  useEffect(() => {
    clearPasswordFlow();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateProfileOptionClick = (href: string) => {
    setPendingHref(href);
    setSelectedServices([]);
    setCreateProfileStep("services");
  };

  const handleServicesContinue = (selected: string[]) => {
    setSelectedServices(selected);
    setSignUpSubsidiary(selected);
    setCreateProfileStep("consent");
  };

  const handleConsentContinue = (consent: SignupConsent) => {
    setSignupConsent(consent);
    setCreateProfileStep("closed");
    if (pendingHref) {
      router.push(pendingHref);
    }
  };

  const handleExistingCustomerOptionClick = (href: string) => {
    setPendingExistingCustomerHref(href);
    setExistingCustomerConsentOpen(true);
  };

  const handleExistingCustomerConsentContinue = (consent: SignupConsent) => {
    setSignupConsent(consent);
    setExistingCustomerConsentOpen(false);
    if (pendingExistingCustomerHref) {
      router.push(pendingExistingCustomerHref);
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center px-5 py-8 sm:px-10 lg:px-16 lg:py-10">
      <motion.div className="self-center" {...logoReveal}>
        <Image
          src="/images/1_Meristem_I_White.png"
          alt="Meristem"
          width={360}
          height={82}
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
            onOptionClick={(option) => handleCreateProfileOptionClick(option.href)}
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
            title="Switch to One Meristem"
            subtitle="Already on WealthBuddy or Meritrade?"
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
            onOptionClick={(option) => handleExistingCustomerOptionClick(option.href)}
          />
        </motion.div>
      </div>

      <CookieSettings
        open={showCookieSettings}
        onOpenChange={setShowCookieSettings}
      />

      <SelectSignupServicesModal
        open={createProfileStep === "services"}
        onOpenChange={(open) => {
          if (!open) setCreateProfileStep("closed");
        }}
        defaultSelected={selectedServices}
        onContinue={handleServicesContinue}
      />

      <SignupPermissionsConsentModal
        open={createProfileStep === "consent"}
        onOpenChange={(open) => {
          if (!open) setCreateProfileStep("closed");
        }}
        onContinue={handleConsentContinue}
      />

      <SignupPermissionsConsentModal
        open={existingCustomerConsentOpen}
        onOpenChange={setExistingCustomerConsentOpen}
        onContinue={handleExistingCustomerConsentContinue}
      />
    </div>
  );
}
