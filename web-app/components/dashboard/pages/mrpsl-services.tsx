"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ChevronLeft, ArrowLeft, ChevronRight } from "lucide-react";
import { RegistrarIcon } from "@/components/svgs";
import { SubsidiaryInfoModal } from "@/components/dashboard/subsidiary-info-modal";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  contentFadeIn,
  staggerChildren,
  cardStaggerItem,
} from "@/components/dashboard/animation-variants";

const INTRO_SEEN_KEY = "mrpsl-probate-intro-seen";

const services = [
  {
    id: "probate-shares",
    title: "Probate & Shares Transmission",
    description:
      "Transfer ownership of the rightful beneficiaries after probate approval.",
    available: true,
  },
  {
    id: "registrars",
    title: "Registrars Services",
    description:
      "Access services provided by share registrars for managing and updating stock records.",
    available: false,
  },
  {
    id: "dividend",
    title: "Dividend Management",
    description:
      "Claim, update, or redirect dividend payments associated with the shares.",
    available: false,
  },
  {
    id: "kyc",
    title: "KYC Update",
    description:
      "Update shareholder information to meet verification and regulatory requirements.",
    available: false,
  },
  {
    id: "mandate",
    title: "Mandate Management",
    description:
      "Set or update instructions for how shares and related transactions are handled.",
    available: false,
  },
];

export function MRPSLServicesContent() {
  const router = useRouter();
  const [introModalOpen, setIntroModalOpen] = useState(false);
  const [introSeen, setIntroSeen] = useState(
    () => typeof window !== "undefined" && !!localStorage.getItem(INTRO_SEEN_KEY),
  );

  function handleProbateClick() {
    if (introSeen) {
      router.push("/mrpsl/dashboard");
    } else {
      setIntroModalOpen(true);
    }
  }

  function handleIntroConfirmed() {
    localStorage.setItem(INTRO_SEEN_KEY, "1");
    setIntroSeen(true);
    setIntroModalOpen(false);
    router.push("/mrpsl/dashboard");
  }

  return (
    <>
      <div className="min-h-screen bg-white dark:bg-dark-800">
        <div className="mx-auto max-w-screen-xl px-6 py-10 sm:px-10 sm:py-12">
      <motion.div
        className="space-y-6"
        initial="initial"
        animate="animate"
        variants={staggerChildren}
      >
        {/* Header */}
        <motion.div variants={contentFadeIn} className="space-y-1">
          <button
            onClick={() => router.back()}
            className="mb-4 flex border-0 rounded-full bg-neutral p-2 items-center gap-1 text-sm text-meristem-grey-400 transition-colors hover:text-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:text-white"
          >
            <ArrowLeft className="size-5" />
            {/* Back */}
          </button>
          <h1 className="text-lg font-medium text-meristem-grey-650 dark:text-white">
            Registrars &amp; Probate Services
          </h1>
          <p className="text-sm font-light mt-4 text-meristem-grey-425 dark:text-meristem-grey-300">
            What would you like to do today?
          </p>
        </motion.div>

        {/* Service Cards */}
        <motion.div
          variants={contentFadeIn}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {services.map((service, index) =>
            service.available ? (
              <motion.button
                key={service.id}
                variants={cardStaggerItem}
                custom={index}
                onClick={handleProbateClick}
                className="flex items-center gap-4 cursor-pointer rounded-xl border border-neutral-350  bg-dark-750/3 p-4 text-left transition-colors hover:border-[#FBB255]/50 hover:bg-[#FFF6E6]/40 dark:border-meristem-grey-700 dark:bg-dark-700 dark:hover:border-[#FBB255]/40 dark:hover:bg-[#FBB255]/5"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-neutral-350 border border-meristem-grey-175 dark:bg-[#FBB255]/10">
                  <RegistrarIcon size={14} color="#FBB255" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-normal text-meristem-grey-700 dark:text-white">
                    {service.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                    {service.description}
                  </p>
                </div>
                {/* <ChevronRight className="size-4 shrink-0 text-meristem-grey-400 dark:text-meristem-grey-500" /> */}
              </motion.button>
            ) : (
              <Tooltip key={service.id}>
                <TooltipTrigger asChild>
                  <motion.div
                    variants={cardStaggerItem}
                    custom={index}
                    className="flex cursor-not-allowed items-center gap-4 rounded-xl border border-neutral-350 bg-dark-750/3 p-4 text-left opacity-60 dark:border-meristem-grey-700 dark:bg-dark-700"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-neutral-350 border border-meristem-grey-175 dark:bg-[#FBB255]/10">
                      <RegistrarIcon size={14} color="#FBB255" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-normal text-meristem-grey-425 dark:text-white">
                        {service.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                        {service.description}
                      </p>
                    </div>
                    {/* <ChevronRight className="size-4 shrink-0 text-meristem-grey-400 dark:text-meristem-grey-500" /> */}
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="top">Coming Soon</TooltipContent>
              </Tooltip>
            ),
          )}
        </motion.div>
      </motion.div>
        </div>
      </div>

      <SubsidiaryInfoModal
        open={introModalOpen}
        onOpenChange={setIntroModalOpen}
        subsidiaryHref="/mrpsl"
        destinationHref="/mrpsl/dashboard"
        onProceed={handleIntroConfirmed}
      />
    </>
  );
}
