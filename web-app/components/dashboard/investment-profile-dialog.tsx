"use client";

import { Lightbulb, CircleCheck, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface InvestmentProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTakeAssessment?: () => void;
}

const benefits = [
  "Easy online stock trading",
  "Research and market insights",
  "Portfolio support tools",
];

export function InvestmentProfileDialog({
  open,
  onOpenChange,
  onTakeAssessment,
}: InvestmentProfileDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex! flex-col! items-center gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-2xl",
          "dark:border-dark-500 dark:bg-dark-800",
          "h-fit max-h-[calc(100dvh-32px)] w-[min(560px,calc(100vw-32px))] max-w-[min(560px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(560px,calc(100vw-32px))]",
        )}
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only font-medium sm:font-medium">
          Setup Your Investment Profile
        </DialogTitle>

        {/* Close button */}
        <button
          onClick={() => onOpenChange(false)}
          className={cn(
            "absolute top-4 right-4 z-10 flex size-9 items-center justify-center rounded-full",
            "bg-meristem-grey-75 text-meristem-grey-650 hover:bg-meristem-grey-120",
            "dark:bg-dark-600 dark:text-dark-100 dark:hover:bg-dark-500",
            "transition-colors",
          )}
        >
          <X className="size-4" />
          <span className="sr-only">Close</span>
        </button>

        {/* Content */}
        <div className="flex w-full flex-col items-center px-6 pt-10 pb-6">
          {/* Concentric circles with lightbulb */}
          <div className="relative flex items-center justify-center">
            {/* Outer circle — #F8F8F8 */}
            <div
              className={cn(
                "flex items-center justify-center rounded-full",
                "size-[200px] bg-[#F8F8F8] dark:bg-[#1C1C1E]",
              )}
            >
              {/* Middle circle — #ECECED */}
              <div
                className={cn(
                  "flex items-center justify-center rounded-full",
                  "size-[152px] bg-[#ECECED] dark:bg-[#2C2C2E]",
                )}
              >
                {/* Inner circle — #E3E3E5 */}
                <div
                  className={cn(
                    "flex items-center justify-center rounded-full",
                    "size-[108px] bg-[#E3E3E5] dark:bg-[#3A3A3C]",
                  )}
                >
                  <Lightbulb
                    className="size-10 text-msbl-green-850 dark:text-msbl-green"
                    strokeWidth={1.5}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Title */}
          <h3 className="mt-6 text-center text-xl font-medium text-meristem-grey-900 dark:text-white">
            Setup Your Investment Profile
          </h3>

          {/* Description */}
          <p className="mt-2 text-center text-sm leading-relaxed font-light text-meristem-grey-500 dark:text-meristem-grey-300">
            Knowing your investment profile helps you make better decisions. It
            guides the type of investments you see, the risks you take, and how
            you grow your wealth over time.
          </p>

          {/* How this helps you */}
          <p className="mt-5 text-center text-sm font-normal text-meristem-grey-425 dark:text-meristem-grey-200">
            How this helps you:
          </p>

          {/* Benefits */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-1.5">
                <CircleCheck className="size-4 flex-shrink-0 text-meristem-grey-500 dark:text-meristem-grey-300" strokeWidth={1.5} />
                <span className="text-xs text-meristem-grey-600 dark:text-meristem-grey-300">
                  {benefit}
                </span>
              </div>
            ))}
          </div>

          {/* Take Assessment button */}
          <Button
            onClick={() => {
              onTakeAssessment?.();
              onOpenChange(false);
            }}
            className="mt-12 w-full rounded-xl bg-meristem-grey-900 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900/90 dark:bg-white dark:text-meristem-grey-900 dark:hover:bg-white/90"
          >
            Take Assessment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
