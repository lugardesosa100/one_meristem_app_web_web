"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { OnboardingBanner } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import { CreateTargetSavingsDialog } from "@/components/dashboard/savings/create-target-savings-dialog";
import { TargetSavingsListDialog } from "@/components/dashboard/savings/target-savings-list-dialog";
import { GroupSavingsListDialog } from "@/components/dashboard/savings/group-savings-list-dialog";
import { FlexibleSavingsDialog } from "@/components/dashboard/savings/flexible-savings-dialog";
import { FlexibleSavingsListDialog } from "@/components/dashboard/savings/flexible-savings-list-dialog";
import { walletCardVariant, balanceReveal } from "@/components/dashboard/animation-variants";
import { usePersonalSavings } from "@/hooks/use-wealth";

/* ── Mock data (transaction history – will be replaced with API data) ── */

const transactionHistory = [
  {
    id: "1",
    date: "August 26, 2025",
    time: "3:24 AM",
    description: "Q3, 2025 Dividend Reinvestment",
    amount: "2,000.90",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "2",
    date: "July 10, 2025",
    time: "3:24 AM",
    description: "Sold 8,020 units @ 1.44",
    amount: "15,900.45",
    currency: "₦",
    status: "Successful" as const,
    type: "debit" as const,
  },
  {
    id: "3",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful" as const,
    type: "credit" as const,
  },
  {
    id: "4",
    date: "June 30, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "5",
    date: "June 12, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Pending" as const,
    type: "credit" as const,
  },
];

/* ── Helpers ── */

function formatBalance(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/* ── Savings balance card ── */

interface SavingsCardProps {
  label: string;
  balance: number;
  index: number;
  onClick?: () => void;
}

function SavingsCard({ label, balance, index, onClick }: SavingsCardProps) {
  const [visible, setVisible] = useState(true);

  return (
    <motion.div
      variants={walletCardVariant}
      initial="initial"
      animate="animate"
      whileHover="hover"
      custom={index}
      onClick={onClick}
      className={cn(
        "rounded-2xl border border-meristem-grey-150 bg-white p-5 dark:border-dark-300 dark:bg-dark-500 lg:p-6",
        onClick && "cursor-pointer"
      )}
    >
      <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
        {label}
      </p>

      <div className="mt-3 flex items-center gap-3">
        <AnimatePresence mode="wait">
          {visible ? (
            <motion.span
              key="visible"
              variants={balanceReveal}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="whitespace-nowrap text-xl font-semibold text-meristem-grey-900 dark:text-white md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl"
            >
              ₦ {formatBalance(balance)}
            </motion.span>
          ) : (
            <motion.span
              key="hidden"
              variants={balanceReveal}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="whitespace-nowrap text-xl font-semibold text-meristem-grey-900 dark:text-white md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl"
            >
              ••••••••
            </motion.span>
          )}
        </AnimatePresence>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-meristem-grey-400 hover:text-meristem-grey-600 dark:text-meristem-grey-500 dark:hover:text-meristem-grey-300"
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? (
            <Eye className="h-5 w-5" />
          ) : (
            <EyeOff className="h-5 w-5" />
          )}
          <span className="sr-only">
            {visible ? "Hide balance" : "Show balance"}
          </span>
        </Button>
      </div>
    </motion.div>
  );
}

/* ── Main content ── */

export function SavingsContent() {
  const [targetSavingsOpen, setTargetSavingsOpen] = useState(false);
  const [targetSavingsListOpen, setTargetSavingsListOpen] = useState(false);
  const [groupSavingsListOpen, setGroupSavingsListOpen] = useState(false);
  const [flexibleSavingsOpen, setFlexibleSavingsOpen] = useState(false);
  const [flexibleSavingsListOpen, setFlexibleSavingsListOpen] = useState(false);

  const { data: savingsData } = usePersonalSavings();

  const showExisting =
    process.env.NEXT_PUBLIC_SHOW_EXISTING_TARGET_SAVINGS === "true";

  const handleTargetSavingsClick = () => {
    if (showExisting) {
      setTargetSavingsListOpen(true);
    } else {
      setTargetSavingsOpen(true);
    }
  };

  // Compute balances from API data
  const savings = savingsData?.data ?? [];
  const flexibleBalance = savings
    .filter((s) => s.savingsType?.toLowerCase().includes("flexible"))
    .reduce((sum, s) => sum + (s.currentAmount ?? 0), 0);
  const targetBalance = savings
    .filter((s) => s.savingsType?.toLowerCase().includes("target"))
    .reduce((sum, s) => sum + (s.currentAmount ?? 0), 0);
  const groupBalance = savings
    .filter((s) => s.savingsType?.toLowerCase().includes("group"))
    .reduce((sum, s) => sum + (s.currentAmount ?? 0), 0);

  const savingsAccounts = [
    { id: "flexible", label: "Flexible Savings", balance: flexibleBalance },
    { id: "target", label: "Target Savings", balance: targetBalance },
    { id: "group", label: "Group Savings", balance: groupBalance },
  ];

  const hasExistingFlexible = savings.some(
    (s) =>
      s.savingsType?.toUpperCase().includes("FLEXIBLE") ||
      s.savingsType?.toUpperCase().includes("LOCK"),
  );

  const handleFlexibleSavingsClick = () => {
    if (hasExistingFlexible) {
      setFlexibleSavingsListOpen(true);
    } else {
      setFlexibleSavingsOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banners */}
      <BannersLayout>
        <BannerItem>
          <OnboardingBanner />
        </BannerItem>
        <BannerItem>
          <InvestmentStyleBanner />
        </BannerItem>
      </BannersLayout>

      {/* Savings Cards - 3 across on desktop, stacked on mobile */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {savingsAccounts.map((account, index) => (
          <SavingsCard
            key={account.id}
            label={account.label}
            balance={account.balance}
            index={index}
            onClick={
              account.id === "target"
                ? handleTargetSavingsClick
                : account.id === "flexible"
                  ? handleFlexibleSavingsClick
                  : account.id === "group"
                    ? () => setGroupSavingsListOpen(true)
                    : undefined
            }
          />
        ))}
      </div>

      {/* Transaction History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <TransactionHistory transactions={transactionHistory} />
      </motion.div>

      {/* Create Target Savings Dialog */}
      <CreateTargetSavingsDialog
        open={targetSavingsOpen}
        onOpenChange={setTargetSavingsOpen}
      />

      {/* Existing Target Savings List Dialog */}
      <TargetSavingsListDialog
        open={targetSavingsListOpen}
        onOpenChange={setTargetSavingsListOpen}
      />

      {/* Group Savings List Dialog */}
      <GroupSavingsListDialog
        open={groupSavingsListOpen}
        onOpenChange={setGroupSavingsListOpen}
      />

      {/* Flexible Savings List Dialog */}
      <FlexibleSavingsListDialog
        open={flexibleSavingsListOpen}
        onOpenChange={setFlexibleSavingsListOpen}
      />

      {/* Flexible Savings Dialog (create new) */}
      <FlexibleSavingsDialog
        open={flexibleSavingsOpen}
        onOpenChange={setFlexibleSavingsOpen}
      />
    </div>
  );
}
