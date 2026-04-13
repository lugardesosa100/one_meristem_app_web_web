"use client";

import { useState } from "react";
import { Eye, EyeOff, ArrowUp, Users } from "lucide-react";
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
import { CautionIcon } from "@/components/svgs";
import {
  groupSavingsSummary,
  groupSavingsPlans,
  type GroupSavingsPlan,
} from "@/data/group-savings-mock-data";
import { GroupSavingsDetailDialog } from "./group-savings-detail-dialog";
import { CreateGroupSavingsDialog } from "./create-group-savings-dialog";

/* ── Helpers ── */

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/* ── Props ── */

interface GroupSavingsListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ── Component ── */

export function GroupSavingsListDialog({
  open,
  onOpenChange,
}: GroupSavingsListDialogProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [tab, setTab] = useState<"ongoing" | "completed">("ongoing");
  const [selectedPlan, setSelectedPlan] = useState<GroupSavingsPlan | null>(
    null,
  );
  const [createOpen, setCreateOpen] = useState(false);

  const filteredPlans = groupSavingsPlans.filter((p) => p.status === tab);

  return (
    <>
      <SideDialog open={open} onOpenChange={onOpenChange}>
        <SideDialogContent className="sm:max-w-[484px]">
          <SideDialogHeader>
            <div className="flex items-center justify-between">
              <SideDialogTitle className="text-2xl sm:text-2xl">Group Savings</SideDialogTitle>
              <span className="rounded-full border border-msbl-green-150 bg-msbl-green-50 px-3 py-1 text-xs font-medium text-msbl-green-750 dark:border-green-800 dark:bg-green-950 dark:text-green-400">
                {groupSavingsSummary.interestRate}
              </span>
            </div>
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
                      ₦{formatMoney(groupSavingsSummary.totalBalance)}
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

             { balanceVisible &&  <div className="mt-1.5 flex items-center gap-1.5 text-sm">
                <ArrowUp className="size-3.5 text-mwml-purple-300" />
                <span className="font-normal underline text-mwml-purple-300">
                  +₦{formatMoney(groupSavingsSummary.gain)} in{" "}
                  {groupSavingsSummary.gainPeriod}
                </span>
                </div>
            }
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
                  No {tab} group savings
                </p>
              ) : (
                filteredPlans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className="w-full rounded-xl border border-neutral-350 p-4 text-left transition-colors hover:border-meristem-grey-200 dark:border-dark-500 dark:hover:border-dark-400"
                  >
                    <div className="flex items-center gap-3">
                      {/* Plan emoji icon */}
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-mwml-purple-775 border border-mwml-purple-850 dark:bg-dark-600">
                        <span className="text-2xl">{plan.emoji}</span>
                      </div>

                      {/* Plan info */}
                      <div className="min-w-0 flex-1">
                        <span className="block text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                          {plan.name}
                        </span>
                        <div className="mt-1.5 flex bg-meristem-grey-350 rounded-md justify-between p-2 items-center gap-2 text-xs text-meristem-grey-400 dark:text-meristem-grey-300">
                          <span className="font-light">
                            Time to Target:{" "}
                            <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                              {plan.timeToTarget}
                            </span>
                          </span>
                          <div className="h-3 w-px bg-meristem-grey-175 dark:bg-dark-500" />
                          <span className="font-light">
                            Member:{" "}
                            <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                              {plan.memberCount}
                              {plan.memberCount >= plan.maxMembers
                                ? " (Max)"
                                : ""}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Warning banner */}
            <div className="flex items-start gap-3 rounded-xl bg-mwml-purple-50 p-4 dark:border-yellow-800 dark:bg-yellow-950/50">
              <CautionIcon className="size-5 shrink-0 text-mwml-purple" />
              <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                If you withdraw before the set date, you will forfeit all
                accrued interest and a 1% payment processing fee will apply 😩
              </p>
            </div>
          </SideDialogBody>

          <SideDialogFooter>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="flex-1 rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                Create New Goal
              </button>
              <button
                type="button"
                className="flex size-[52px] shrink-0 bg-meristem-grey-900 items-center justify-center rounded-xl border border-meristem-grey-175 bg-meristem-grey-900 text-neutral-50 transition-colors hover:bg-meristem-grey-50 dark:border-dark-500 dark:bg-dark-600 dark:text-dark-100 dark:hover:bg-dark-500"
              >
                <Users className="size-5" />
              </button>
            </div>
          </SideDialogFooter>
        </SideDialogContent>
      </SideDialog>

      {/* Detail view for selected plan */}
      <GroupSavingsDetailDialog
        open={!!selectedPlan}
        onOpenChange={(v: boolean) => {
          if (!v) setSelectedPlan(null);
        }}
        plan={selectedPlan}
      />

      {/* Create new group goal */}
      <CreateGroupSavingsDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}
