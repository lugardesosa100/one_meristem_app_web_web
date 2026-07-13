"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Loader2 } from "lucide-react";
import { useVerificationStatus, type VerificationTask } from "@/hooks/use-verification-status";
import { VerificationStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

function statusBadge(status: VerificationStatus) {
  switch (status) {
    case VerificationStatus.APPROVED:
      return { label: "Verified", className: "bg-msbl-green-25 text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green" };
    case VerificationStatus.PENDING:
      return { label: "Pending", className: "bg-warning-75 text-warning dark:bg-warning/10" };
    case VerificationStatus.REJECTED:
      return { label: "Rejected", className: "bg-error-75 text-error dark:bg-error/10" };
    default:
      return { label: "Not Started", className: "bg-meristem-grey-75 text-meristem-grey-425 dark:bg-dark-500 dark:text-meristem-grey-300" };
  }
}

export function VerificationStatusPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { verificationTasks, statistics, isLoading } = useVerificationStatus();

  const backLink = pathname?.replace(/\/verification-status$/, "") ?? "#";
  const addressPath = pathname?.replace(/\/profile\/verification-status$/, "/proof-of-address") ?? "#";

  const handleTaskClick = (task: VerificationTask) => {
    if (task.completed) return;
    if (task.id === "nin") {
      router.push(`${pathname}/nin`);
    } else if (task.id === "address") {
      router.push(addressPath);
    }
    // bvn has no self-serve re-submission flow yet — status-only row.
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-meristem-grey-800 dark:text-dark-50">
            Verification Status
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            Complete these steps to fully verify your account.
          </p>
        </div>
        <Link
          href={backLink}
          className="text-sm font-medium text-meristem-grey-500 underline-offset-4 transition hover:text-meristem-grey-800 dark:text-meristem-grey-300 dark:hover:text-dark-50"
        >
          Back to profile
        </Link>
      </div>

      <div className="rounded-[32px] border border-meristem-grey-200 bg-white p-6 shadow-sm dark:border-dark-500 dark:bg-dark-800">
        {isLoading ? (
          <div className="flex min-h-[160px] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-meristem-grey-425" />
          </div>
        ) : (
          <>
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-meristem-grey-650 dark:text-white">
                  {statistics.percentageDisplay}% task completed
                </span>
                <span className="text-meristem-grey-425 dark:text-meristem-grey-300">
                  {statistics.completedCount}/{statistics.totalCount}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-500">
                <div
                  className="h-full rounded-full bg-meristem-green transition-all duration-300 dark:bg-dark-green-200"
                  style={{ width: `${statistics.percentageDisplay}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              {verificationTasks.map((task) => {
                const badge = statusBadge(task.status);
                const isClickable = !task.completed && task.id !== "bvn";

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleTaskClick(task)}
                    disabled={!isClickable}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border border-meristem-grey-150 p-4 text-left transition-colors dark:border-dark-500",
                      isClickable && "hover:bg-meristem-grey-75 dark:hover:bg-dark-700",
                      !isClickable && "cursor-default"
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-meristem-grey-650 dark:text-white">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs font-light text-meristem-grey-425 dark:text-meristem-grey-300">
                        {task.description}
                      </p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-medium", badge.className)}>
                      {badge.label}
                    </span>
                    {isClickable && (
                      <ChevronRight className="size-4 shrink-0 text-meristem-grey-300 dark:text-meristem-grey-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
