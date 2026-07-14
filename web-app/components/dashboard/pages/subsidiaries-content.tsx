"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { StarLightIcon, PlayIcon } from "@/components/svgs";
import { SubsidiaryCard } from "@/components/dashboard/subsidiary-card";
import { SecurityPinModal } from "@/components/dashboard/security-pin-modal";
import { SubsidiaryInfoModal } from "@/components/dashboard/subsidiary-info-modal";
import { LifestyleSolutionsDialog } from "@/components/dashboard/lifestyle/lifestyle-solutions-dialog";
import { useSubsidiarySwitcher } from "@/hooks/use-subsidiary-switcher";
import { SUBSIDIARY_PICKER_ITEMS } from "@/lib/config/subsidiary-picker";
import {
  contentFadeIn,
  staggerChildren,
  cardStaggerItem,
} from "@/components/dashboard/animation-variants";

const subsidiaries = SUBSIDIARY_PICKER_ITEMS.map((item) => ({
  id: item.id,
  title: item.title,
  description: item.description,
  href: item.href,
  icon: <item.icon size={28} color={item.iconColor} />,
  bgColor: item.bgColor,
}));

type Tab = "all" | "my";

export function SubsidiariesContent() {
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [lifestyleDialogOpen, setLifestyleDialogOpen] = useState(false);
  const {
    pinModalOpen,
    setPinModalOpen,
    infoModalOpen,
    setInfoModalOpen,
    targetHref,
    requestSwitch,
    handlePinSuccess,
  } = useSubsidiarySwitcher();

  // Lifestyle Solutions isn't a subsidiary product that requires PIN-gated
  // switching/onboarding — it's a standalone feature available under every
  // subsidiary, opened as a popup rather than switched into like a product.
  function handleNavigate(sub: (typeof subsidiaries)[number]) {
    if (sub.id === "lifestyle") {
      setLifestyleDialogOpen(true);
      return;
    }
    if (sub.href !== "#") requestSwitch(sub.href);
  }

  return (
    <>
    <motion.div
      className="flex flex-col gap-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      {/* Banner */}
      <motion.div
        variants={contentFadeIn}
        className="relative overflow-hidden rounded-[20px] bg-dark-750 px-6 py-6 sm:px-8 sm:py-7"
      >
        <div className="relative z-10 max-w-[80%] sm:max-w-[60%]">
          <p className="mb-2 whitespace-nowrap text-[10px] font-medium uppercase tracking-widest text-white/80 sm:text-xs">
            Explore the Meristem Ecosystem
          </p>
          <h2 className="mb-4 text-base font-medium leading-snug text-white sm:text-2xl">
            Access services across investing, stockbroking, financing, trustee
            services, and more in one place.
          </h2>
          <button className="inline-flex items-center gap-2 rounded-full bg-msbl-green-75 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-msbl-green-75/90 sm:px-5 sm:py-2.5 sm:text-sm">
            Watch Video
            <div className="rounded-full p-1 bg-meristem-grey-350">
                <PlayIcon size={12} color="#16A34A" />
            </div>
          </button>
        </div>
        {/* Decorative stars */}
        <div className="pointer-events-none absolute inset-0">
          {/* Main large star - center */}
          <StarLightIcon size={50} className="absolute right-[7%] top-[25%] sm:hidden" />
          <StarLightIcon size={100} className="absolute right-[7%] top-[25%] hidden sm:block" />
          {/* Top-left - closer to center */}
          <StarLightIcon size={30} color="#FFFFFFCC" className="absolute right-[14%] top-[5%] sm:hidden" />
          <StarLightIcon size={60} color="#FFFFFFCC" className="absolute right-[14%] top-[5%] hidden sm:block" />
          {/* Top-right */}
          <StarLightIcon size={30} color="#FFFFFFCC" className="absolute right-[2%] top-[1%] sm:hidden" />
          <StarLightIcon size={60} color="#FFFFFFCC" className="absolute right-[2%] top-[1%] hidden sm:block" />
          {/* Bottom-left - tip peeking from bottom */}
          <StarLightIcon size={40} color="#FFFFFFCC" className="absolute bottom-[-20%] right-[14%] sm:hidden" />
          <StarLightIcon size={80} color="#FFFFFFCC" className="absolute bottom-[-20%] right-[14%] hidden sm:block" />
          {/* Bottom-right */}
          <StarLightIcon size={25} color="#FFFFFFCC" className="absolute bottom-[8%] right-[2%] sm:hidden" />
          <StarLightIcon size={55} color="#FFFFFFCC" className="absolute bottom-[8%] right-[2%] hidden sm:block" />
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        variants={contentFadeIn}
        className="flex gap-6 border-b border-neutral-200 dark:border-meristem-grey-700"
      >
        <button
          onClick={() => setActiveTab("all")}
          className={`pb-3 text-sm font-light transition-colors ${
            activeTab === "all"
              ? "border-b-2 border-msbl-green-75 text-msbl-green-75 font-normal"
              : "text-meristem-grey-400 hover:text-meristem-grey-600 dark:text-meristem-grey-400 dark:hover:text-meristem-grey-200"
          }`}
        >
          All Products
        </button>
        <button
          onClick={() => setActiveTab("my")}
          className={`pb-3 text-sm font-light transition-colors ${
            activeTab === "my"
              ? "border-b-2 border-msbl-green-75 text-msbl-green-75 font-normal"
              : "text-meristem-grey-400 hover:text-meristem-grey-600 dark:text-meristem-grey-400 dark:hover:text-meristem-grey-200"
          }`}
        >
          My Products
        </button>
      </motion.div>

      {/* Cards Grid */}
      {activeTab === "all" ? (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {subsidiaries.slice(0, 3).map((sub, index) => (
              <motion.div
                key={sub.title}
                variants={cardStaggerItem}
                initial="initial"
                animate="animate"
                custom={index}
              >
                <SubsidiaryCard
                  title={sub.title}
                  description={sub.description}
                  href={sub.href}
                  icon={sub.icon}
                  bgColor={sub.bgColor}
                  onNavigate={sub.id === "lifestyle" || sub.href !== "#" ? () => handleNavigate(sub) : undefined}
                />
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            {subsidiaries.slice(3).map((sub, index) => (
              <motion.div
                key={sub.title}
                variants={cardStaggerItem}
                initial="initial"
                animate="animate"
                custom={index + 3}
                className="w-full sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]"
              >
                <SubsidiaryCard
                  title={sub.title}
                  description={sub.description}
                  href={sub.href}
                  icon={sub.icon}
                  bgColor={sub.bgColor}
                  onNavigate={sub.id === "lifestyle" || sub.href !== "#" ? () => handleNavigate(sub) : undefined}
                />
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center justify-center py-16"
        >
          <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            No subscribed products yet.
          </p>
        </motion.div>
      )}
    </motion.div>

    <SecurityPinModal
      open={pinModalOpen}
      onOpenChange={setPinModalOpen}
      onSuccess={handlePinSuccess}
    />

    <SubsidiaryInfoModal
      open={infoModalOpen}
      onOpenChange={setInfoModalOpen}
      subsidiaryHref={targetHref}
      destinationHref={targetHref}
    />

    <LifestyleSolutionsDialog open={lifestyleDialogOpen} onOpenChange={setLifestyleDialogOpen} />
    </>
  );
}
