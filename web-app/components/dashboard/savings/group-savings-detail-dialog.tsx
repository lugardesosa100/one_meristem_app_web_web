"use client";

import { useState } from "react";
import { ArrowLeft, Plus, Trophy, Users, Settings } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { SavingsActionCard } from "./savings-action-card";
import { SavingsPlanCardTwo } from "./savings-plan-card-two";
import { TransactionHistorySecondary } from "./transaction-history-secondary";
import { TransactionHistorySheet } from "./transaction-history-sheet";
import { CreateGroupSavingsDialog } from "./create-group-savings-dialog";
import { GroupSavingsMembersDialog } from "./group-savings-members-dialog";
import { GroupSavingsLeaderboardDialog } from "./group-savings-leaderboard-dialog";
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
  const [membersOpen, setMembersOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  if (!plan) return null;

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[540px]">
        <SideDialogHeader showBack={false}>
          <SideDialogTitle className="sr-only">{plan.name}</SideDialogTitle>
        </SideDialogHeader>

        <div className="flex items-center justify-between px-5 sm:px-8 -mt-4">
          <DialogPrimitive.Close asChild>
            <button className="rounded-full p-1.5 text-meristem-grey-600 transition-colors bg-meristem-grey-75 dark:text-dark-100 dark:hover:bg-dark-500">
              <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
            </button>
          </DialogPrimitive.Close>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full text-meristem-grey-400 transition-colors bg-neutral-200 hover:bg-meristem-grey-50 hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:bg-dark-600 dark:hover:text-dark-100"
          >
            <Settings className="size-5" />
            <span className="sr-only">Settings</span>
          </button>
        </div>

        <SideDialogBody className="space-y-6">
          {/* Plan info card */}
          <div className="rounded-xl border border-meristem-grey-175 p-4 dark:border-dark-500">
            <div className="flex items-center gap-3">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-mwml-purple-775 border-1 border-mwml-purple-850 dark:bg-dark-600 dark:border-dark-400">
                <span className="text-3xl">{plan.emoji}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                  {plan.name}
                </h3>
                <div className="mt-1.5 flex items-center bg-neutral-100 p-2 justify-between rounded gap-2 text-xs text-meristem-grey-400 dark:text-meristem-grey-300">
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
                      {plan.memberCount >= plan.maxMembers ? " (Max)" : ""}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Top Up / Leaderboard / Members actions */}
          <SavingsActionCard
            actions={[
              {
                icon: <Plus className="size-5" strokeWidth={1.5} />,
                label: "Top Up",
              },
              {
                icon: <Trophy className="size-5" strokeWidth={1.5} />,
                label: "Leaderboard",
                onClick: () => setLeaderboardOpen(true),
              },
              {
                icon: <Users className="size-5" strokeWidth={1.5} />,
                label: "Members",
                onClick: () => setMembersOpen(true),
              },
            ]}
          />

          {/* Savings Plan */}
          <SavingsPlanCardTwo
            onAction={() => setEditDialogOpen(true)}
            details={[
              { label: "Start Date", value: plan.nextDueDate },
              { label: "Interest", value: plan.interestRate },
              { label: "Withdrawal Date", value: plan.maturityDate },
              { label: "Individual Target", value: `${plan.currency}${formatMoney(plan.contributionAmount)}` },
            ]}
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

      <GroupSavingsMembersDialog
        open={membersOpen}
        onOpenChange={setMembersOpen}
        members={plan.members}
      />

      <GroupSavingsLeaderboardDialog
        open={leaderboardOpen}
        onOpenChange={setLeaderboardOpen}
        members={plan.members}
      />
    </SideDialog>
  );
}
