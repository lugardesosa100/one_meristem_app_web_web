"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  id: string;
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStepIndex: number;
  className?: string;
}

export function StepIndicator({
  steps,
  currentStepIndex,
  className,
}: StepIndicatorProps) {
  return (
    <div className={cn("relative flex", className)}>
      {steps.map((step, index) => {
        const isActive = index === currentStepIndex;
        const isCompleted = index < currentStepIndex;
        const isUpcoming = index > currentStepIndex;
        const isLastStep = index === steps.length - 1;

        return (
          <div key={step.id} className="relative flex flex-1">
            {/* Circle and text column - centered in step */}
            <div className="flex w-full flex-col items-center">
              {/* Circle */}
              <div
                className={cn(
                  "relative z-10 flex shrink-0 items-center justify-center rounded-full font-medium transition-colors",
                  isActive &&
                    "size-10 border-2 border-mtl-blue bg-mtl-blue text-sm text-white",
                  isCompleted &&
                    "size-8 border-2 border-mtl-blue-400 bg-mtl-blue-400 text-xs text-white",
                  isUpcoming &&
                    "size-8 bg-mtl-blue-200 text-xs dark:bg-dark-300"
                )}
              >
                {isCompleted && <Check className="size-4" />}
              </div>

              {/* Text label - centered under circle */}
              <span
                className={cn(
                  "mt-3 text-center text-sm font-medium text-meristem-grey-400 dark:text-dark-100"
                )}
              >
                {step.label}
              </span>
            </div>

            {/* Connecting Line - extends from center of current circle to center of next circle */}
            {!isLastStep && (
              <div
                className="absolute left-1/2 top-5 h-0.5 -translate-y-1/2 bg-dark-150 opacity-30 dark:bg-dark-200 dark:opacity-30"
                style={{
                  width: "100%",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
