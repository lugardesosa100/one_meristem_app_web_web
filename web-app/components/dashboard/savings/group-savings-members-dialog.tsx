"use client";

import { useState } from "react";
import { ArrowDown, ArrowDownUp, ArrowUp } from "lucide-react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";

/* ── Types ── */

export interface GroupMember {
  id: string;
  name: string;
  avatar?: string;
  amount: number;
  currency: string;
  progress: number;
}

interface GroupSavingsMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: GroupMember[];
}

/* ── Component ── */

export function GroupSavingsMembersDialog({
  open,
  onOpenChange,
  members,
}: GroupSavingsMembersDialogProps) {
  const [sortAsc, setSortAsc] = useState(true);

  const sorted = [...members].sort((a, b) =>
    sortAsc
      ? new Date(a.id).getTime() - new Date(b.id).getTime()
      : new Date(b.id).getTime() - new Date(a.id).getTime()
  );

  function formatMoney(amount: number) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function getInitials(name: string) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 1);
  }

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[540px]">
        <SideDialogHeader>
          <SideDialogTitle className="text-xl font-medium text-meristem-grey-650 dark:text-dark-100">
            Members
          </SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody className="space-y-4 !pt-0">
          {/* Count & Sort */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-meristem-grey-425 dark:text-meristem-grey-300">
              Total Count: {members.length}
            </span>
            <button
              type="button"
              onClick={() => setSortAsc((prev) => !prev)}
              className="flex items-center gap-1 text-sm font-normal text-meristem-grey-650 transition-colors hover:text-meristem-grey-425 dark:text-dark-100 dark:hover:text-meristem-grey-300"
            >
              Date Joined
              <span className="flex flex-col">
                <ArrowDownUp className="text-meristem-grey-650 size-4 dark:text-dark-100"/>
              </span>
            </button>
          </div>

          {/* Member list */}
          <div className="flex flex-col gap-3">
            {sorted.map((member) => (
              <div
                key={member.id}
                className="rounded-xl border border-neutral-350 px-4 py-3 dark:border-dark-500"
              >
                {/* Top row: avatar + name + amount */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {member.avatar ? (
                      <Image
                        src={member.avatar}
                        alt={member.name}
                        width={40}
                        height={40}
                        className="size-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 text-sm font-medium text-meristem-grey-425 dark:bg-dark-600 dark:text-dark-200">
                        {getInitials(member.name)}
                      </div>
                    )}
                    <span className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                      {member.name}
                    </span>
                  </div>
                  <span className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                    {member.currency} {formatMoney(member.amount)}
                  </span>
                </div>

                {/* Bottom row: progress bar + percentage */}
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-msbl-green-150 dark:bg-dark-600">
                    <div
                      className="h-full rounded-full bg-msbl-green-750 transition-all"
                      style={{ width: `${Math.min(member.progress, 100)}%` }}
                    />
                  </div>
                  <span className="min-w-[70px] text-right text-xs text-meristem-grey-425 dark:text-meristem-grey-300">
                    {member.progress}% Progress
                  </span>
                </div>
              </div>
            ))}
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
