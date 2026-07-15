"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Minus, Lock, Unlock } from "lucide-react";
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
import { TopUpSavingsDialog } from "./topup-savings-dialog";
import { WithdrawSavingsDialog } from "./withdraw-savings-dialog";
import { useSavingsById, useSavingsTransactions } from "@/hooks/use-wealth";

/* ── Helpers ── */

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

function daysUntil(dateStr: string) {
  if (!dateStr) return null;
  const now = new Date();
  const target = new Date(dateStr);
  const diff = Math.ceil(
    (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diff <= 0) return "Matured";
  if (diff === 1) return "1 day left";
  if (diff < 30) return `${diff} days left`;
  const months = Math.round(diff / 30);
  return `${months} month${months > 1 ? "s" : ""} left`;
}

/* ── Props ── */

interface FlexibleSavingsDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savingsUuid: string | null;
  customerId?: string;
}

/* ── Component ── */

export function FlexibleSavingsDetailDialog({
  open,
  onOpenChange,
  savingsUuid,
  customerId,
}: FlexibleSavingsDetailDialogProps) {
  const [txSheetOpen, setTxSheetOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const { data: savingsData, isLoading } = useSavingsById(open ? savingsUuid : null, customerId);
  const plan = savingsData?.data ?? null;
  const { data: txData } = useSavingsTransactions(plan?.uuid ?? savingsUuid, customerId);

  if (!plan) {
    if (open && isLoading) {
      return (
        <SideDialog open={open} onOpenChange={onOpenChange}>
          <SideDialogContent className="sm:max-w-[484px]">
            <SideDialogBody className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-mwml-purple-850 border-t-transparent" />
            </SideDialogBody>
          </SideDialogContent>
        </SideDialog>
      );
    }
    return null;
  }

  const isLocked = !plan.allowAccess;
  const progressPercent = plan.targetAmount > 0
    ? Math.min((plan.currentAmount / plan.targetAmount) * 100, 100)
    : 0;

  const timeLeft = daysUntil(plan.maturityDate);

  const transactions = (txData?.data ?? []).map((tx) => ({
    id: String(tx.id),
    description: tx.description,
    date: tx.reference,
    amount: `₦ ${formatMoney(Math.abs(tx.amount))}`,
    currency: "₦",
    status: (tx.transactionType?.toLowerCase().includes("failed")
      ? "Failed"
      : tx.transactionType?.toLowerCase().includes("pending")
        ? "Pending"
        : "Successful") as "Successful" | "Failed" | "Pending",
    type: (tx.transactionType?.toUpperCase() === "CREDIT" || tx.transactionType?.toUpperCase() === "INITIAL" ? "credit" : "debit") as "credit" | "debit",
  }));

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[484px]">
        <SideDialogHeader>
          <div className="flex items-center justify-between">
            <SideDialogTitle>{plan.savingsName}</SideDialogTitle>
            {timeLeft && (
              <span className="text-sm font-normal text-mwml-purple dark:text-mwml-purple-400">
                {timeLeft}
              </span>
            )}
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
                    ₦ {formatMoney(plan.currentAmount)}
                  </span>
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    of ₦ {formatMoney(plan.targetAmount)}
                  </span>
                </div>

                <p className="mt-2 text-center text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                  {progressPercent >= 100
                    ? "Great job! You've saved 100% of your target"
                    : `You've saved ${progressPercent.toFixed(0)}% of your target`}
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
              </div>
            </div>
          </div>

          {/* Top Up / Withdraw actions */}
          <SavingsActionCard
            actions={[
              { icon: <Plus className="size-5" strokeWidth={1.5} />, label: "Top Up", onClick: () => setTopUpOpen(true) },
              { icon: <Minus className="size-5" strokeWidth={1.5} />, label: "Withdraw", onClick: () => !isLocked && setWithdrawOpen(true) },
            ]}
          />

          {/* Savings Plan */}
          <SavingsPlanCard
            headline="Savings Type:"
            headlineHighlight={isLocked ? "Locked Savings" : "Flexible Savings"}
            actionLabel=""
            details={[
              { label: "Maturity", value: formatDate(plan.maturityDate) },
              ...(plan.interestRate > 0
                ? [{ label: "Interest Rate", value: `${plan.interestRate}% P.A` }]
                : []),
            ]}
          />

          {/* Lock Status Badge */}
          <div className="flex items-center gap-2 rounded-lg border border-meristem-grey-150 px-4 py-3 dark:border-dark-300">
            {isLocked ? (
              <>
                <Lock className="size-4 text-amber-500" />
                <span className="text-sm font-normal text-meristem-grey-650 dark:text-white">
                  This savings is locked until {formatDate(plan.maturityDate)}
                </span>
              </>
            ) : (
              <>
                <Unlock className="size-4 text-green-500" />
                <span className="text-sm font-normal text-meristem-grey-650 dark:text-white">
                  You can withdraw from this savings at any time
                </span>
              </>
            )}
          </div>

          {/* Transaction History */}
          <TransactionHistorySecondary
            transactions={transactions.slice(0, 3)}
            onViewAll={() => setTxSheetOpen(true)}
          />
        </SideDialogBody>
      </SideDialogContent>

      <TransactionHistorySheet
        open={txSheetOpen}
        onOpenChange={setTxSheetOpen}
        transactions={transactions}
      />

      <TopUpSavingsDialog
        open={topUpOpen}
        onOpenChange={setTopUpOpen}
        savingsUuid={plan.uuid}
        savingsName={plan.savingsName}
        customerId={customerId}
      />

      <WithdrawSavingsDialog
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
        savingsUuid={plan.uuid}
        savingsName={plan.savingsName}
        currentAmount={plan.currentAmount}
        customerId={customerId}
      />
    </SideDialog>
  );
}
