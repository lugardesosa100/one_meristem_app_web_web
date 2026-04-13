"use client";

import { cn } from "@/lib/utils";

interface FormStepperProps {
  totalSteps: number;
  currentStep: number;
  className?: string;
}

export function FormStepper({
  totalSteps,
  currentStep,
  className,
}: FormStepperProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepIndex = i + 1;
        const isCompleted = stepIndex <= currentStep;

        return (
          <div
            key={stepIndex}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-300",
              isCompleted
                ? "bg-msbl-green-250 dark:bg-dark-green-200"
                : "bg-neutral-300 dark:bg-dark-500"
            )}
          />
        );
      })}
    </div>
  );
}
