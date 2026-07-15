"use client";

import { useState, useMemo } from "react";
import { Eye, EyeOff, ArrowUp, Lock, Unlock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { cn } from "@/lib/utils";
import { balanceReveal } from "@/components/dashboard/animation-variants";
import { usePersonalSavings } from "@/hooks/use-wealth";
import { FlexibleSavingsDialog } from "./flexible-savings-dialog";
import { FlexibleSavingsDetailDialog } from "./flexible-savings-detail-dialog";
import type { CustomerSavingsData } from "@/lib/types/wealth";
/* ── Helpers ── */

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/* ── Props ── */

interface FlexibleSavingsListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId?: string;
}

/* ── Component ── */

export function FlexibleSavingsListDialog({
  open,
  onOpenChange,
  customerId,
}: FlexibleSavingsListDialogProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [tab, setTab] = useState<"ongoing" | "completed">("ongoing");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedUuid, setSelectedUuid] = useState<string | null>(null);

  const { data: savingsData } = usePersonalSavings(customerId);

  const flexibleSavings = useMemo(() => {
    const all = savingsData?.data ?? [];
    return all.filter(
      (s) =>
        s.savingsType?.toUpperCase().includes("FLEXIBLE") ||
        s.savingsType?.toUpperCase().includes("LOCK"),
    );
  }, [savingsData]);

  const totalBalance = flexibleSavings.reduce(
    (sum, s) => sum + (s.currentAmount ?? 0),
    0,
  );

  const totalInterest = flexibleSavings.reduce(
    (sum, s) => sum + ((s.interestRate ?? 0) > 0 ? s.currentAmount * (s.interestRate / 100) : 0),
    0,
  );

  const filteredPlans = flexibleSavings.filter((s) => {
    const status = s.savingsStatus?.toUpperCase();
    if (tab === "ongoing") return status === "ACTIVE" || status === "ONGOING";
    return status === "COMPLETED" || status === "MATURED";
  });

  const isLocked = (s: CustomerSavingsData) => !s.allowAccess;

  const savingsProgress = (s: CustomerSavingsData) => {
    if (!s.targetAmount || s.targetAmount === 0) return 0;
    return (s.currentAmount / s.targetAmount) * 100;
  };

  return (
    <>
      <SideDialog open={open} onOpenChange={onOpenChange}>
        <SideDialogContent className="sm:max-w-[484px]">
          <SideDialogHeader>
            <SideDialogTitle className="text-2xl sm:text-2xl">
              Flexible Savings
            </SideDialogTitle>
          </SideDialogHeader>

          <SideDialogBody className="space-y-6">
            {/* Total Balance */}
            <div>
              <div className="flex items-center gap-3">
                <AnimatePresence mode="wait">
                  {balanceVisible ? (
                    <motion.span
                      key="visible"
                      variants={balanceReveal}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-2xl font-medium text-meristem-grey-900 dark:text-white sm:text-3xl"
                    >
                      ₦{formatMoney(totalBalance)}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hidden"
                      variants={balanceReveal}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-2xl font-semibold text-meristem-grey-900 dark:text-white sm:text-3xl"
                    >
                      ••••••••
                    </motion.span>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setBalanceVisible((v) => !v)}
                  className="text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-meristem-grey-500 dark:hover:text-meristem-grey-300"
                >
                  {balanceVisible ? (
                    <Eye className="size-5" />
                  ) : (
                    <EyeOff className="size-5" />
                  )}
                </button>
              </div>

              {totalInterest > 0 && (
                <div className="mt-1.5 flex items-center gap-1.5 text-sm">
                  <ArrowUp className="size-3.5 text-mwml-purple-300" />
                  <span className="font-normal underline text-mwml-purple-300">
                    +₦{formatMoney(totalInterest)} estimated interest
                  </span>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="inline-flex w-full rounded-2xl bg-meristem-grey-120 p-1 dark:border-dark-500">
              {(["ongoing", "completed"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "flex-1 rounded-lg py-2.5 text-sm font-normal capitalize transition-all",
                    tab === t
                      ? "bg-white text-meristem-grey-975 shadow-sm dark:bg-dark-500 dark:text-dark-100"
                      : "text-meristem-grey-275 hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-dark-100",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Plan cards */}
            <div className="space-y-3">
              {filteredPlans.length === 0 ? (
                <p className="py-8 text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
                  No {tab} savings plans
                </p>
              ) : (
                filteredPlans.map((plan) => (
                  <button
                    key={plan.uuid}
                    type="button"
                    onClick={() => setSelectedUuid(plan.uuid)}
                    className="w-full rounded-xl border border-neutral-350 p-4 text-left transition-colors hover:border-meristem-grey-200 dark:border-dark-500 dark:hover:border-dark-400"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                          {plan.savingsName}
                        </span>
                        {isLocked(plan) ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                            <Lock className="size-2.5" />
                            Locked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-600 dark:bg-green-900/20 dark:text-green-400">
                            <Unlock className="size-2.5" />
                            Flexible
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-normal text-meristem-grey-900 dark:text-white">
                        ₦ {formatMoney(plan.currentAmount)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex rounded-lg bg-meristem-grey-350 p-2 items-center justify-between">
                      <span className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                        Savings Progress
                      </span>
                      <span className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                        {savingsProgress(plan).toFixed(2)}%
                      </span>
                    </div>

                    {plan.interestRate > 0 && (
                      <div className="mt-2 flex rounded-lg bg-meristem-grey-350 p-2 items-center justify-between">
                        <span className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                          Interest Rate
                        </span>
                        <span className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                          {plan.interestRate}% P.A
                        </span>
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </SideDialogBody>

          <SideDialogFooter>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="w-full rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
            >
              Create New Savings
            </button>
          </SideDialogFooter>
        </SideDialogContent>
      </SideDialog>

      {/* Detail view for selected plan */}
      <FlexibleSavingsDetailDialog
        open={!!selectedUuid}
        onOpenChange={(v: boolean) => {
          if (!v) setSelectedUuid(null);
        }}
        savingsUuid={selectedUuid}
        customerId={customerId}
      />

      {/* Create new flexible savings */}
      <FlexibleSavingsDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}
