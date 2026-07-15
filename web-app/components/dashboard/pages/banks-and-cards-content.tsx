"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { FormTabs } from "@/components/ui/form-tabs";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import {
  WithdrawalBankTab,
  LinkedCardsTab,
  type LinkedCard,
} from "@/components/dashboard/banks-and-cards-dialog";
import { AddNewCardDialog } from "@/components/dashboard/add-new-card-dialog";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const TABS = ["Withdrawal Bank", "Linked Cards"] as const;

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

export function BanksAndCardsContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const [activeTab, setActiveTab] = useState<string>(TABS[0]);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [linkedCards, setLinkedCards] = useState<LinkedCard[]>([]);

  return (
    <motion.div
      className="mx-auto w-full max-w-lg space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Banks and Cards" fallbackHref={`${prefix}/settings`} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <FormTabs tabs={[...TABS]} activeTab={activeTab} onTabChange={setActiveTab} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        {activeTab === TABS[0] ? (
          <WithdrawalBankTab />
        ) : (
          <LinkedCardsTab
            linkedCards={linkedCards}
            onRemoveCard={(card) =>
              setLinkedCards((prev) => prev.filter((c) => c.last4 !== card.last4 || c.first4 !== card.first4))
            }
            onAddCard={() => setAddCardOpen(true)}
          />
        )}
      </motion.div>

      <AddNewCardDialog
        open={addCardOpen}
        onOpenChange={setAddCardOpen}
        onCardAdded={(card) => {
          setLinkedCards((prev) => [...prev, card]);
          setAddCardOpen(false);
        }}
      />
    </motion.div>
  );
}
