"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { X, CircleCheckBig, ChevronRight, Info } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  MsblIcon,
  WealthIcon,
  TrusteeIcon,
  RegistrarIcon,
} from "@/components/svgs";

interface Feature {
  title: string;
  description: string;
}

interface SubsidiaryInfoConfig {
  icon: ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  features: Feature[];
  featureStyle?: "check" | "chevron";
  hasInterestOption?: boolean;
  hasCheckboxTerms?: boolean;
  ctaLabel: string;
  regulatoryText: string;
}

const subsidiaryConfigs: Record<string, SubsidiaryInfoConfig> = {
  "/msbl": {
    icon: <MsblIcon size={40} color="#28B67A" />,
    iconBg: "#28b67a",
    title: "Stockbroking",
    subtitle:
      "Buy and sell stocks with real-time market prices, reliable trade execution, and clear visibility of your portfolio.",
    features: [
      {
        title: "Stock trading",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth through the buying and selling of stocks.",
      },
      {
        title: "Portfolio tracking",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth through the buying and selling of stocks.",
      },
      {
        title: "Market insights",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth through the buying and selling of stocks.",
      },
    ],
    ctaLabel: "Start Trading",
    regulatoryText:
      "Meristem Stockbrokers Limited is licensed and regulated by the Security and Exchange Commission.",
  },
  "/mwml": {
    icon: <WealthIcon size={40} color="#A875B4" />,
    iconBg: "#A875B4",
    title: "Wealth Management",
    subtitle:
      "Allows individuals and organizations to invest secure instruments to grow and preserve wealth.",
    features: [
      {
        title: "Financial planning",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth.",
      },
      {
        title: "Portfolio management",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth.",
      },
      {
        title: "Investment advisory",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth.",
      },
    ],
    hasInterestOption: true,
    ctaLabel: "Start Investing",
    regulatoryText:
      "Meristem Wealth Management Limited is licensed and regulated by the Security and Exchange Commission.",
  },
  "/trustees": {
    icon: <TrusteeIcon size={40} color="#5091CD" />,
    iconBg: "#5091CD",
    title: "Trustee Services",
    subtitle:
      "Designed for individuals, corporations, and institutions to preserve and transfer wealth across generations through structured asset management and protection.",
    features: [
      {
        title: "Estate planning",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth through the buying and selling of stocks.",
      },
      {
        title: "Corporate trusts",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth through the buying and selling of stocks.",
      },
      {
        title: "Prudential/family trusts",
        description:
          "Meritrade by Meristem Stockbrokers is designed to give direct access to beginners and professionals who want to grow their wealth through the buying and selling of stocks.",
      },
    ],
    ctaLabel: "Proceed",
    regulatoryText:
      "Meristem Trustees Limited is licensed and regulated by the Security and Exchange Commission.",
  },
  "/mrpsl": {
    icon: <RegistrarIcon size={40} color="#FBB255" />,
    iconBg: "#FBB255",
    title: "Probate & Shares Transmission",
    subtitle:
      "Meristem Probate & Shares Transmission Services is designed for individuals and families to ensure the proper administration, documentation, and transfer of assets in line with legal and regulatory requirements.",
    features: [
      {
        title: "Estate administration & probate",
        description:
          "Manage the legal process of administering an estate, validating wills, and distributing assets to rightful beneficiaries.",
      },
      {
        title: "Will validation & execution",
        description:
          "Ensure your will is legally binding, properly executed, and faithfully carried out according to your wishes.",
      },
      {
        title: "Share transfer & asset documentation",
        description:
          "Transfer ownership of shares and other financial assets with accurate documentation and full regulatory compliance.",
      },
    ],
    featureStyle: "chevron",
    hasCheckboxTerms: true,
    ctaLabel: "Continue",
    regulatoryText:
      "Meristem Registrars and Probate Services Limited is licensed and regulated by the Security and Exchange Commission.",
  },
};

interface SubsidiaryInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subsidiaryHref: string;
  destinationHref?: string;
  onProceed?: () => void;
}

export function SubsidiaryInfoModal({
  open,
  onOpenChange,
  subsidiaryHref,
  destinationHref,
  onProceed,
}: SubsidiaryInfoModalProps) {
  const [interestPreference, setInterestPreference] = useState<
    "allow" | "exclude" | null
  >(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const router = useRouter();
  const config = subsidiaryConfigs[subsidiaryHref];

  if (!config) return null;

  function handleProceed() {
    if (onProceed) {
      onProceed();
      return;
    }
    onOpenChange(false);
    if (subsidiaryHref === "/msbl") {
      router.push("/msbl-setup");
    } else {
      router.push(destinationHref ?? subsidiaryHref);
    }
  }

  function handleOpenChange(value: boolean) {
    if (!value) {
      setInterestPreference(null);
      setTermsAccepted(false);
    }
    onOpenChange(value);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-md"
      >
        <DialogTitle className="sr-only">{config.title}</DialogTitle>

        {/* Close button */}
        <button
          onClick={() => handleOpenChange(false)}
          className="absolute right-4 top-4 z-10 rounded-full p-1 text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-white"
        >
          <X className="size-5" />
          <span className="sr-only">Close</span>
        </button>

        {/* Header - icon, title, subtitle */}
        <div className="flex flex-col self-center items-center bg-meristem-grey-350 border-b border-neutral-100 mt-14 mx-6 p-2 dark:border-meristem-grey-700">
          <div className="mb-0 flex size-16 items-center justify-center">
            {config.icon}
          </div>
          <h2 className="mb-2 text-xl font-normal text-meristem-grey-650 dark:text-white">
            {config.title}
          </h2>
          <p className="text-center text-sm font-light leading-relaxed text-meristem-grey-400 dark:text-meristem-grey-300">
            {config.subtitle}
          </p>
        </div>

        {/* Features section */}
        <div className="px-6 pb-2 pt-2">
          <h3 className="mb-4 text-sm font-normal text-meristem-grey-425 dark:text-white">
            What You Should Know:
          </h3>
          <div className="flex flex-col gap-5">
            {config.features.map((feature) => (
              <div key={feature.title} className="flex gap-3">
                {config.featureStyle === "chevron" ? (
                  <ChevronRight className="mt-0.5 size-5 shrink-0 text-meristem-grey-400 dark:text-meristem-grey-300" />
                ) : (
                  <CircleCheckBig className="mt-0.5 size-5 shrink-0 text-meristem-grey-400 dark:text-meristem-grey-300" />
                )}
                <div>
                  <p className="mb-1 text-sm font-normal text-meristem-grey-650 dark:text-white">
                    {feature.title}
                  </p>
                  <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interest preference - only for wealth management */}
        {config.hasInterestOption && (
          <div className="px-6 pb-2 pt-4">
            <div className="mb-3 flex items-center gap-1.5">
              <p className="text-sm font-light text-meristem-grey-650 dark:text-white">
                Do You Want Investments With Interest?
              </p>
              <Info color="#16A34A" className="size-4 text-meristem-grey-400" />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => setInterestPreference("allow")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm transition-colors ${
                  interestPreference === "allow"
                    ? "border-meristem-grey-425 bg-neutral-50 text-meristem-grey-425"
                    : "border-neutral-200 text-meristem-grey-400 hover:border-neutral-300 dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-meristem-grey-600"
                }`}
              >
                <div
                  className={`flex size-5 items-center justify-center rounded-full border ${
                    interestPreference === "allow"
                      ? "border-meristem-grey-425"
                      : "border-neutral-300 dark:border-meristem-grey-600"
                  }`}
                >
                  {interestPreference === "allow" && (
                    <svg
                      className="size-3 text-meristem-grey-425"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
                Yes, Allow Interest
              </button>
              <button
                onClick={() => setInterestPreference("exclude")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm transition-colors ${
                  interestPreference === "exclude"
                    ? "border-meristem-grey-425 bg-neutral-50 text-meristem-grey-425"
                    : "border-neutral-200 text-meristem-grey-400 hover:border-neutral-300 dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-meristem-grey-600"
                }`}
              >
                <div
                  className={`flex size-5 items-center justify-center rounded-full border ${
                    interestPreference === "exclude"
                      ? "border-meristem-grey-425"
                      : "border-neutral-300 dark:border-meristem-grey-600"
                  }`}
                >
                  {interestPreference === "exclude" && (
                    <svg
                      className="size-3 text-meristem-grey-425"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
                No, Exclude Interest
              </button>
            </div>
          </div>
        )}

        {/* Terms and CTA */}
        <div className="px-6 pb-4 pt-2">
          {config.hasCheckboxTerms ? (
            <label className="mb-4 flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 cursor-pointer accent-dark-750"
              />
              <span className="text-[10px] text-meristem-grey-275 dark:text-meristem-grey-300 sm:text-xs">
                By proceeding, you agree to our{" "}
                <a href="#" className="font-normal text-msbl-green-75 hover:underline">
                  Terms of Use
                </a>{" "}
                and{" "}
                <a href="#" className="font-normal text-msbl-green-75 hover:underline">
                  Privacy policy
                </a>
              </span>
            </label>
          ) : (
            <p className="mb-4 text-[10px] text-meristem-grey-275 dark:text-meristem-grey-300 sm:text-xs">
              By proceeding, you agree to our{" "}
              <a href="#" className="font-normal text-msbl-green-75 hover:underline">
                Terms and Conditions
              </a>
            </p>
          )}
          <Button
            onClick={handleProceed}
            disabled={
              (config.hasInterestOption && !interestPreference) ||
              (config.hasCheckboxTerms === true && !termsAccepted)
            }
            className="h-12 mt-2 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:opacity-50 dark:bg-white dark:text-dark-750 dark:hover:bg-white/90"
          >
            {config.ctaLabel}
          </Button>
        </div>

        {/* Regulatory footer */}
        <div className="px-6 py-4">
          <p className="text-center font-normal text-[10px] leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
            {config.regulatoryText}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
