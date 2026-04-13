"use client";

import { useState } from "react";
import { Eye, EyeOff, ArrowUp } from "lucide-react";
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
import {
  targetSavingsSummary,
  targetSavingsPlans,
  type TargetSavingsPlan,
} from "@/data/target-savings-mock-data";
import { TargetSavingsDetailDialog } from "./target-savings-detail-dialog";
import { CreateTargetSavingsDialog } from "./create-target-savings-dialog";

/* ── Helpers ── */

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/* ── Props ── */

interface TargetSavingsListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ── Component ── */

export function TargetSavingsListDialog({
  open,
  onOpenChange,
}: TargetSavingsListDialogProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [tab, setTab] = useState<"ongoing" | "completed">("ongoing");
  const [selectedPlan, setSelectedPlan] = useState<TargetSavingsPlan | null>(
    null,
  );
  const [createOpen, setCreateOpen] = useState(false);

  const filteredPlans = targetSavingsPlans.filter((p) => p.status === tab);

  return (
    <>
      <SideDialog open={open} onOpenChange={onOpenChange}>
        <SideDialogContent className="sm:max-w-[484px]">
          <SideDialogHeader>
            <SideDialogTitle className="text-2xl sm:text-2xl">Target Savings</SideDialogTitle>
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
                      ₦{formatMoney(targetSavingsSummary.totalBalance)}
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

              <div className="mt-1.5 flex items-center gap-1.5 text-sm">
                <ArrowUp className="size-3.5 text-mwml-purple-300" />
                <span className="font-normal underline text-mwml-purple-300">
                  +₦{formatMoney(targetSavingsSummary.gain)} in {targetSavingsSummary.gainPeriod}
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="inline-flex w-full bg-meristem-grey-120 rounded-2xl p-1 dark:border-dark-500">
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
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className="w-full rounded-xl border border-neutral-350 p-4 text-left transition-colors hover:border-meristem-grey-200 dark:border-dark-500 dark:hover:border-dark-400"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                        {plan.name}
                      </span>
                      <span className="text-sm font-normal text-meristem-grey-900 dark:text-white">
                        {plan.currency} {formatMoney(plan.balance)}
                      </span>
                    </div>
                    <div className="mt-2.5 flex bg-meristem-grey-350 p-2 rounded-lg items-center justify-between">
                      <span className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                        Savings Progress
                      </span>
                      <span className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                        {plan.savingsProgress.toFixed(2)}%
                      </span>
                    </div>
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
              Create New Goal
            </button>
          </SideDialogFooter>
        </SideDialogContent>
      </SideDialog>

      {/* Detail view for selected plan */}
      <TargetSavingsDetailDialog
        open={!!selectedPlan}
        onOpenChange={(v: boolean) => {
          if (!v) setSelectedPlan(null);
        }}
        plan={selectedPlan}
      />

      {/* Create new goal */}
      <CreateTargetSavingsDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}
