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
      {/* Background lines */}
      <div className="absolute left-0 right-0 top-5 flex">
        {steps.slice(0, -1).map((_, index) => (
          <div
            key={`line-${index}`}
            className={cn(
              "h-0.5 flex-1",
              index < currentStepIndex
                ? "bg-mtl-blue-400"
                : "bg-meristem-grey-300 dark:bg-dark-400"
            )}
          />
        ))}
      </div>

      {/* Steps */}
      {steps.map((step, index) => {
        const isActive = index === currentStepIndex;
        const isCompleted = index < currentStepIndex;
        const isUpcoming = index > currentStepIndex;

        return (
          <div
            key={step.id}
            className="relative flex flex-1 flex-col items-center"
            style={{ zIndex: 10 }}
          >
            {/* Circle */}
            <div
              className={cn(
                "relative z-10 flex shrink-0 items-center justify-center rounded-full border-2 font-medium transition-colors",
                isActive &&
                  "size-10 border-mtl-blue-400 bg-mtl-blue-400 text-sm text-white",
                isCompleted &&
                  "size-8 border-mtl-blue-400 bg-mtl-blue-400 text-xs text-white",
                isUpcoming &&
                  "size-8 border-meristem-grey-300 bg-white text-xs text-meristem-grey-400 dark:border-dark-400 dark:bg-transparent dark:text-meristem-grey-500"
              )}
            >
              {isCompleted ? <Check className="size-4" /> : index + 1}
            </div>

            {/* Text label - centered below circle */}
            <span
              className={cn(
                "mt-3 text-center text-sm font-medium",
                (isActive || isCompleted) &&
                  "text-meristem-grey-700 dark:text-white",
                isUpcoming &&
                  "text-meristem-grey-400 dark:text-meristem-grey-500"
              )}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
