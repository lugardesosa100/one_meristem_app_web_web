"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import {
  MsblIcon,
  WealthIcon,
  TrusteeIcon,
  RegistrarIcon,
  LifestyleIcon,
} from "@/components/svgs";
import { SubsidiaryCard } from "@/components/dashboard/subsidiary-card";
import { SecurityPinModal } from "@/components/dashboard/security-pin-modal";
import { SubsidiaryInfoModal } from "@/components/dashboard/subsidiary-info-modal";
import { LifestyleSolutionsDialog } from "@/components/dashboard/lifestyle/lifestyle-solutions-dialog";
import { ChatButton } from "@/components/chat-button";
import { useUserProfile, useAllInstruments, USER_QUERY_KEY } from "@/hooks/use-user";
import { useOnboardProduct } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store";

const SUBSIDIARY_CODE_MAP: Record<string, string> = {
  "/msbl": "MSBL",
  "/mwml": "MWML",
  "/trustees": "MTL",
  "/mrpsl": "MRPSL",
};

const subsidiaries = [
  {
    id: "msbl",
    title: "Stockbroking",
    description:
      "Buy and sell stocks with real-time market prices, reliable trade execution, and clear visibility of your portfolio",
    href: "/msbl",
    icon: <MsblIcon size={28} color="#28B67A" />,
    bgColor: "#28b67a",
  },
  {
    id: "mwml",
    title: "Wealth Management",
    description:
      "Invest in mutual funds and other financial instruments and access wealth management services designed to grow.",
    href: "/mwml",
    icon: <WealthIcon size={28} color="#A875B4" />,
    bgColor: "#A875B4",
  },
  {
    id: "trustees",
    title: "Trustee Services",
    description:
      "Manage and protect assets through formal trust arrangements designed to safeguard and transfer wealth.",
    href: "/trustees",
    icon: <TrusteeIcon size={28} color="#5091CD" />,
    bgColor: "#5091cd",
  },
  {
    id: "mrpsl",
    title: "Registrars & Probate",
    description:
      "Professional management of share records, probate processes, and estate administration to ensure compliance.",
    href: "/mrpsl",
    icon: <RegistrarIcon size={24} color="#FBB255" />,
    bgColor: "#FBB255",
  },
  {
    id: "lifestyle",
    title: "Lifestyle Solutions",
    description:
      "Get more done with solutions built to cater to your daily living",
    href: "#",
    icon: <LifestyleIcon size={28} color="#003DA5" />,
    bgColor: "#003DA5",
  },
];

export default function LandingPage() {
  const { isLoading } = useUserProfile();
  const { user } = useAuthStore();
  const { data: allInstrumentsData } = useAllInstruments();
  const { mutate: onboardProduct } = useOnboardProduct();
  const queryClient = useQueryClient();

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [targetHref, setTargetHref] = useState("");
  const [lifestyleDialogOpen, setLifestyleDialogOpen] = useState(false);

  function isAccessed(href: string): boolean {
    const code = SUBSIDIARY_CODE_MAP[href];
    if (!code) return false;
    return user?.userInstruments?.some((i) => i.code === code) ?? false;
  }

  function handleNavigate(sub: (typeof subsidiaries)[number]) {
    // Lifestyle Solutions isn't a subsidiary product that requires PIN-gated
    // switching/onboarding — it's a standalone feature, opened as a popup.
    if (sub.id === "lifestyle") {
      setLifestyleDialogOpen(true);
      return;
    }
    if (sub.href === "#") return;
    setTargetHref(sub.href);
    setPinModalOpen(true);
  }

  function handlePinSuccess() {
    if (isAccessed(targetHref)) {
      // Already onboarded — navigate directly, no API call, no info modal
      window.location.href = targetHref;
      return;
    }

    const code = SUBSIDIARY_CODE_MAP[targetHref];
    const subsidiaryId = allInstrumentsData?.data?.userInstrumentResponses
      ?.find((i) => i.code === code)
      ?.id?.toString();
    if (subsidiaryId) {
      onboardProduct(subsidiaryId, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
          setInfoModalOpen(true);
        },
        onError: () => {
          setInfoModalOpen(true);
        },
      });
    } else {
      setInfoModalOpen(true);
    }
  }

  return (
    <>
      <div className="relative flex min-h-screen flex-col bg-neutral-50 dark:bg-dark-800">
        {/* Header - Mobile */}
        <header className="px-6 pt-8 lg:hidden">
          <Image
            src="/images/meristem-logo-dark.svg"
            alt="Meristem Logo"
            width={140}
            height={36}
            className="dark:hidden"
            priority
          />
          <Image
            src="/svgs/one-meristem-logo.svg"
            alt="Meristem Logo"
            width={140}
            height={36}
            className="hidden dark:block"
            priority
          />
        </header>

        {/* Main Content */}
        <main className="flex flex-1 flex-col px-6 py-8 lg:px-24 lg:py-16">
          <h1 className="mb-8 text-2xl font-normal tracking-tight text-meristem-grey-425 dark:text-meristem-grey-100 lg:text-3xl">
            What would you like to do today?
          </h1>

          {isLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-meristem-grey-425" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {subsidiaries.slice(0, 3).map((sub) => (
                  <SubsidiaryCard
                    key={sub.title}
                    title={sub.title}
                    description={sub.description}
                    href={sub.href}
                    icon={sub.icon}
                    bgColor={sub.bgColor}
                    onNavigate={sub.id === "lifestyle" || sub.href !== "#" ? () => handleNavigate(sub) : undefined}
                  />
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
                {subsidiaries.slice(3).map((sub) => (
                  <div key={sub.title} className="w-full sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
                    <SubsidiaryCard
                      title={sub.title}
                      description={sub.description}
                      href={sub.href}
                      icon={sub.icon}
                      bgColor={sub.bgColor}
                      onNavigate={sub.id === "lifestyle" || sub.href !== "#" ? () => handleNavigate(sub) : undefined}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </main>

        <ChatButton />
      </div>

      <SecurityPinModal
        open={pinModalOpen}
        onOpenChange={setPinModalOpen}
        onSuccess={handlePinSuccess}
      />

      <SubsidiaryInfoModal
        open={infoModalOpen}
        onOpenChange={setInfoModalOpen}
        subsidiaryHref={targetHref}
      />

      <LifestyleSolutionsDialog open={lifestyleDialogOpen} onOpenChange={setLifestyleDialogOpen} />
    </>
  );
}
