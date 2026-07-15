"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Minus } from "lucide-react";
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

/* ── Props ── */

interface TargetSavingsDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savingsUuid: string | null;
  customerId?: string;
}

/* ── Component ── */

export function TargetSavingsDetailDialog({
  open,
  onOpenChange,
  savingsUuid,
  customerId,
}: TargetSavingsDetailDialogProps) {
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

  const progressPercent = plan.targetAmount > 0
    ? Math.min((plan.currentAmount / plan.targetAmount) * 100, 100)
    : 0;

  const transactions = (txData?.data ?? []).map((tx) => ({
    id: String(tx.id),
    description: tx.description,
    date: tx.description,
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
          </div>
        </SideDialogHeader>

        <SideDialogBody className="space-y-6">
          {/* Progress card */}
          <div className="rounded-2xl p-1 bg-meristem-grey-350 border border-[#C7CACF80] dark:bg-dark-500">
            <div className="relative overflow-hidden rounded-2xl border border-[#C7CACF80] bg-white p-5 dark:border-dark-500 dark:bg-dark-600">
              <Image
                src="/svgs/savings-card-image.svg"
                alt=""
                fill
                className="pointer-events-none object-cover opacity-15 dark:hidden"
              />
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

                <p className="mt-2 text-xs text-center font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                  Great job! You&apos;ve saved {progressPercent.toFixed(0)}% of
                  your target
                </p>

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
              {
                icon: <Plus className="size-5" strokeWidth={1.5} />,
                label: "Top Up",
                onClick: () => setTopUpOpen(true),
              },
              { icon: <Minus className="size-5" strokeWidth={1.5} />, label: "Withdraw", onClick: () => setWithdrawOpen(true) },
            ]}
          />

          {/* Savings Plan */}
          <SavingsPlanCard
            headline={`${plan.frequency ?? "Monthly"} Contribution:`}
            headlineHighlight={`₦${formatMoney(plan.targetAmount)}`}
            details={[
              { label: "Maturity", value: plan.maturityDate ?? "—" },
              { label: "Interest Rate", value: plan.interestRate ? `${plan.interestRate}%` : "—" },
            ]}
          />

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
