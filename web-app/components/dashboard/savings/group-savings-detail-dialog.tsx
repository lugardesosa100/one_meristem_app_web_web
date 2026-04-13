"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Minus, Users } from "lucide-react";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { SavingsActionCard } from "./savings-action-card";
import { SavingsPlanCard } from "./savings-plan-card";
import { TransactionHistorySecondary } from "./transaction-history-secondary";
import { TransactionHistorySheet } from "./transaction-history-sheet";
import { CreateGroupSavingsDialog } from "./create-group-savings-dialog";
import type { GroupSavingsPlan } from "@/data/group-savings-mock-data";

/* ── Helpers ── */

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/* ── Props ── */

interface GroupSavingsDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: GroupSavingsPlan | null;
}

/* ── Component ── */

export function GroupSavingsDetailDialog({
  open,
  onOpenChange,
  plan,
}: GroupSavingsDetailDialogProps) {
  const [txSheetOpen, setTxSheetOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  if (!plan) return null;

  const progressPercent = Math.min(
    (plan.balance / plan.targetAmount) * 100,
    100,
  );

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[484px]">
        <SideDialogHeader>
          <div className="flex items-center justify-between">
            <SideDialogTitle>{plan.name}</SideDialogTitle>
            <span className="text-sm font-normal text-mwml-purple dark:text-mwml-purple-400">
              {plan.timeToTarget}
            </span>
          </div>
        </SideDialogHeader>

        <SideDialogBody className="space-y-6">
          {/* Progress card */}
          <div className="rounded-2xl bg-meristem-grey-350 p-1 border border-[#C7CACF80] dark:bg-dark-500">
            <div className="relative overflow-hidden rounded-2xl border border-[#C7CACF80] bg-white p-5 dark:border-dark-500 dark:bg-dark-600">
              {/* Light mode background */}
              <Image
                src="/svgs/savings-card-image.svg"
                alt=""
                fill
                className="pointer-events-none object-cover opacity-15 dark:hidden"
              />
              {/* Dark mode background */}
              <Image
                src="/svgs/wealth-background-dark-mode.svg"
                alt=""
                fill
                className="pointer-events-none hidden object-cover opacity-40 dark:block"
              />
              <div className="relative z-10">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl font-medium text-meristem-grey-900 dark:text-white">
                    {plan.currency} {formatMoney(plan.balance)}
                  </span>
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    of {plan.currency} {formatMoney(plan.targetAmount)}
                  </span>
                </div>

                <p className="mt-2 text-center text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                  Great job! You&apos;ve saved {progressPercent.toFixed(0)}% of
                  your target
                </p>

                {/* Progress bar */}
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-msbl-green-150 dark:bg-dark-500">
                    <div
                      className="h-full rounded-full bg-msbl-green-750 transition-all"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="whitespace-nowrap text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    {progressPercent.toFixed(0)}% Progress
                  </span>
                </div>

                {/* Members pill */}
                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <Users className="size-3.5 text-meristem-grey-400 dark:text-meristem-grey-300" />
                  <span className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    {plan.memberCount} Member{plan.memberCount !== 1 ? "s" : ""}
                    {plan.memberCount >= plan.maxMembers ? " (Max)" : ` of ${plan.maxMembers}`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Top Up / Withdraw actions */}
          <SavingsActionCard
            actions={[
              {
                icon: <Plus className="size-5" strokeWidth={1.5} />,
                label: "Top Up",
              },
              {
                icon: <Minus className="size-5" strokeWidth={1.5} />,
                label: "Withdraw",
              },
            ]}
          />

          {/* Savings Plan */}
          <SavingsPlanCard
            headline={`${plan.frequency} Contribution:`}
            headlineHighlight={`${plan.currency}${formatMoney(plan.contributionAmount)}`}
            details={[
              { label: "Next Due Date", value: plan.nextDueDate },
              { label: "Interest Rate", value: plan.interestRate },
            ]}
            onAction={() => setEditDialogOpen(true)}
          />

          {/* Transaction History */}
          <TransactionHistorySecondary
            transactions={plan.transactions.map((tx) => ({
              id: tx.id,
              description: tx.description,
              date: tx.date,
              amount: `${tx.currency} ${formatMoney(tx.amount)}`,
              currency: tx.currency,
              status: tx.status,
              type: tx.type,
            }))}
            onViewAll={() => setTxSheetOpen(true)}
          />
        </SideDialogBody>
      </SideDialogContent>

      <TransactionHistorySheet
        open={txSheetOpen}
        onOpenChange={setTxSheetOpen}
        transactions={plan.transactions.map((tx) => ({
          id: tx.id,
          description: tx.description,
          date: tx.date,
          amount: `${tx.currency} ${formatMoney(tx.amount)}`,
          currency: tx.currency,
          status: tx.status,
          type: tx.type,
        }))}
      />

      <CreateGroupSavingsDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        editPlan={plan}
      />
    </SideDialog>
  );
}
