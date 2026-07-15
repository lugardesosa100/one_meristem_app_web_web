"use client";

import { useState } from "react";
import { Eye, EyeOff, Users } from "lucide-react";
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
import { CreateGroupSavingsDialog } from "./create-group-savings-dialog";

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
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <SideDialog open={open} onOpenChange={onOpenChange}>
        <SideDialogContent className="sm:max-w-[484px]">
          <SideDialogHeader>
            <div className="flex items-center justify-between">
              <SideDialogTitle className="text-2xl sm:text-2xl">Group Savings</SideDialogTitle>
              <span className="rounded-full border border-msbl-green-150 bg-msbl-green-50 px-3 py-1 text-xs font-medium text-msbl-green-750 dark:border-green-800 dark:bg-green-950 dark:text-green-400">
                0% P.A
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
                      ₦0.00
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

            {/* Empty state */}
            <div className="space-y-3">
              <p className="py-8 text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
                No Group Savings Yet
              </p>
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

      {/* Create new group goal */}
      <CreateGroupSavingsDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}
