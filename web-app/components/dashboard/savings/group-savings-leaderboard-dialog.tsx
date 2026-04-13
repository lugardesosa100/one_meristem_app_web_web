"use client";

import { useState } from "react";
import Image from "next/image";
import { CirclePlus } from "lucide-react";
import { UpVectorIcon, DownVectorIcon } from "@/components/svgs";
import { cn } from "@/lib/utils";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogDescription,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { SuccessView } from "@/components/dashboard/success-view";
import type { GroupMember } from "./group-savings-members-dialog";

/* ── Helpers ── */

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

function getTrend(index: number) {
  return index % 2 === 0 ? "up" : "down";
}

function LeaderAvatar({
  member,
  size = 40,
  className = "",
}: {
  member: GroupMember;
  size?: number;
  className?: string;
}) {
  if (member.avatar) {
    return (
      <Image
        src={member.avatar}
        alt={member.name}
        width={size}
        height={size}
        className={`rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className={`flex items-center justify-center rounded-full bg-meristem-grey-75 text-sm font-medium text-meristem-grey-425 dark:bg-dark-600 dark:text-dark-200 ${className}`}
      style={{ width: size, height: size }}
    >
      {getInitials(member.name)}
    </div>
  );
}

/* ── Props ── */

interface GroupSavingsLeaderboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: GroupMember[];
}

/* ── Component ── */

export function GroupSavingsLeaderboardDialog({
  open,
  onOpenChange,
  members,
}: GroupSavingsLeaderboardDialogProps) {
  const [tab, setTab] = useState<"week" | "all">("week");
  const [successMember, setSuccessMember] = useState<GroupMember | null>(null);

  const handlePodiumClick = (member: GroupMember) => {
    if (member.progress >= 100) {
      setSuccessMember(member);
    }
  };

  // Sort members by amount descending for ranking
  const ranked = [...members].sort((a, b) => b.amount - a.amount);
  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  return (
    <>
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[540px]">
        <SideDialogHeader>
          <SideDialogTitle className="text-xl font-medium text-meristem-grey-650 dark:text-dark-100">
            Leaderboard
          </SideDialogTitle>
          <SideDialogDescription className="text-sm text-meristem-grey-425 dark:text-meristem-grey-300">
            See member rankings based on their contributions in this group
          </SideDialogDescription>
        </SideDialogHeader>

        <SideDialogBody className="space-y-6 !pt-0">
          {/* Tab switcher */}
          <div className="inline-flex w-full rounded-2xl bg-meristem-grey-120 p-1 dark:border-dark-500">
            {(["week", "all"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "flex-1 rounded-lg py-2.5 text-sm font-normal transition-all",
                  tab === t
                    ? "bg-white text-meristem-grey-975 shadow-sm dark:bg-dark-500 dark:text-dark-100"
                    : "text-meristem-grey-275 hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-dark-100",
                )}
              >
                {t === "week" ? "This Week" : "All Time"}
              </button>
            ))}
          </div>

          {/* Top 3 podium */}
          {top3.length >= 3 && (
            <div className="flex items-end justify-between px-2 pb-2 sm:justify-center sm:gap-14 sm:px-0">
              {/* 2nd place */}
              <div className="flex w-[90px] flex-col items-center sm:w-auto">
                <div className="flex flex-col items-center gap-0.5">
                  <UpVectorIcon />
                  <span className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">
                    2
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handlePodiumClick(top3[1])}
                  className="mt-1 rounded-full border-1 border-secondary-purple dark:border-dark-500 transition-transform hover:scale-105"
                >
                  <LeaderAvatar member={top3[1]} size={56} />
                </button>
                <span className="mt-1.5 max-w-[80px] truncate text-xs font-light text-meristem-grey-650 dark:text-dark-100 sm:max-w-none">
                  {top3[1].name}
                </span>
                <span className="mt-0.5 whitespace-nowrap text-xs p-1 px-2 bg-msbl-green-150 rounded-lg font-normal text-msbl-green-750">
                  {top3[1].currency} {formatMoney(top3[1].amount)}
                </span>
              </div>

              {/* 1st place */}
              <div className="flex w-[100px] flex-col items-center -mb-2 sm:w-auto">
                <span className="text-3xl">👑</span>
                <button
                  type="button"
                  onClick={() => handlePodiumClick(top3[0])}
                  className="mt-0 rounded-full border-2 border-mwml-purple transition-transform hover:scale-105"
                >
                  <LeaderAvatar member={top3[0]} size={72} />
                </button>
                <span className="mt-1.5 max-w-[90px] truncate text-sm font-light text-meristem-grey-650 dark:text-dark-100 sm:max-w-none">
                  {top3[0].name}
                </span>
                <span className="mt-0.5 whitespace-nowrap text-sm p-1 px-2 bg-msbl-green-150 rounded-lg font-normal text-msbl-green-750">
                  {top3[0].currency} {formatMoney(top3[0].amount)}
                </span>
              </div>

              {/* 3rd place */}
              <div className="flex w-[90px] flex-col items-center sm:w-auto">
                <div className="flex flex-col items-center gap-0.5">
                  <DownVectorIcon />
                  <span className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">
                    3
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handlePodiumClick(top3[2])}
                  className="mt-1 rounded-full border-1 border-secondary-purple dark:border-dark-500 transition-transform hover:scale-105"
                >
                  <LeaderAvatar member={top3[2]} size={56} />
                </button>
                <span className="mt-1.5 max-w-[80px] truncate text-xs font-light text-meristem-grey-650 dark:text-dark-100 sm:max-w-none">
                  {top3[2].name}
                </span>
                <span className="mt-0.5 whitespace-nowrap text-xs p-1 px-2 bg-msbl-green-150 rounded-lg font-normal text-msbl-green-750">
                  {top3[2].currency} {formatMoney(top3[2].amount)}
                </span>
              </div>
            </div>
          )}

          {/* Rest of the members (4th onwards) */}
          <div className="flex flex-col gap-3">
            {rest.map((member, index) => {
              const rank = index + 4;
              const trend = getTrend(index);
              return (
                <div key={member.id}>
                  <div className="flex items-center gap-2">
                    {/* Trend arrow + rank */}
                    <div className="flex w-6 flex-col items-center">
                      {trend === "up" && (
                        <UpVectorIcon width={12} height={7} />
                      )}
                      <span className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">
                        {rank}
                      </span>
                      {trend === "down" && (
                        <DownVectorIcon width={12} height={7} />
                      )}
                    </div>

                    {/* Member card */}
                    <div className="flex-1 rounded-xl border border-neutral-350 px-4 py-3 dark:border-dark-500">
                      {/* Top row: avatar + name + amount */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <LeaderAvatar member={member} size={36} />
                          <span className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                            {member.name}
                          </span>
                        </div>
                        <span className="rounded-full bg-msbl-green-150 px-3 py-1 text-xs font-medium text-msbl-green-750">
                          {member.currency} {formatMoney(member.amount)}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-msbl-green-150 dark:bg-dark-600">
                          <div
                            className="h-full rounded-full bg-msbl-green-750 transition-all"
                            style={{
                              width: `${Math.min(member.progress, 100)}%`,
                            }}
                          />
                        </div>
                        <span className="min-w-[70px] text-right text-xs text-meristem-grey-425 dark:text-meristem-grey-300">
                          {member.progress}% Progress
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>

    {/* Goal completion success dialog */}
    <SideDialog
      open={!!successMember}
      onOpenChange={(v) => !v && setSuccessMember(null)}
    >
      <SideDialogContent className="sm:max-w-[540px]">
        <SideDialogHeader showBack={false} showClose={true}>
          <SideDialogTitle className="sr-only">
            Goal Completed Successfully
          </SideDialogTitle>
        </SideDialogHeader>
        <SuccessView
          title="You did it!"
          description={
            successMember
              ? `You've successfully completed your House Savings goal of ${successMember.currency}${formatMoney(successMember.amount)}`
              : undefined
          }
          actions={[
            {
              label: "Withdraw Funds",
              variant: "primary",
              onClick: () => setSuccessMember(null),
            },
            {
              label: "Create New Goal",
              variant: "secondary",
              onClick: () => setSuccessMember(null),
              icon: (
                <CirclePlus size={20} color="#696D77" strokeWidth={1.25} />
              ),
            },
          ]}
        />
      </SideDialogContent>
    </SideDialog>
    </>
  );
}
