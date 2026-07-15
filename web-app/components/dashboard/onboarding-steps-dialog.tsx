"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, Phone } from "lucide-react";
import { NinIcon } from "@/components/svgs/nin-icon";

function AddressIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.0712 8.54624L10.8212 2.29624C10.602 2.07827 10.3071 1.95605 9.99991 1.95605C9.69275 1.95605 9.39783 2.07827 9.17866 2.29624L2.92866 8.54624C2.82093 8.65283 2.73503 8.77966 2.67599 8.91943C2.61694 9.05919 2.58586 9.20911 2.58441 9.36094V15.6247C2.58441 15.8733 2.68318 16.1118 2.859 16.2876C3.03481 16.4634 3.27327 16.5622 3.52191 16.5622H7.58441C7.83305 16.5622 8.07151 16.4634 8.24732 16.2876C8.42314 16.1118 8.52191 15.8733 8.52191 15.6247V12.4997H11.4594V15.6247C11.4594 15.8733 11.5582 16.1118 11.734 16.2876C11.9098 16.4634 12.1483 16.5622 12.3969 16.5622H16.4594C16.708 16.5622 16.9465 16.4634 17.1223 16.2876C17.2981 16.1118 17.3969 15.8733 17.3969 15.6247V9.36094C17.3955 9.20911 17.3644 9.05919 17.3053 8.91943C17.2463 8.77966 17.1604 8.65283 17.0525 8.54624H17.0712Z"
        stroke="#16A34A"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

export const phoneVerificationStep: OnboardingStep = {
  id: "phone",
  title: "Phone Verification",
  description: "Confirm your phone number to secure account",
  icon: (
    <div className="flex size-10 items-center justify-center rounded-full bg-neutral-50 border border-neutral-350 dark:bg-dark-400 dark:border-dark-300">
      <Phone className="size-5 text-msbl-green-750 dark:text-msbl-green" />
    </div>
  ),
};

interface OnboardingStepsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectStep?: (stepId: string) => void;
  steps?: OnboardingStep[];
}

export const defaultSteps: OnboardingStep[] = [
  {
    id: "nin",
    title: "NIN Verification",
    description: "Submit your national ID for confirmation",
    icon: (
      <div className="flex size-10 items-center justify-center rounded-full bg-neutral-50 border border-neutral-350 dark:bg-dark-400 dark:border-dark-300">
        <NinIcon size={20} />
      </div>
    ),
  },
  {
    id: "address",
    title: "Proof of Address",
    description: "Confirm your address to secure account",
    icon: (
      <div className="flex size-10 items-center justify-center rounded-full bg-neutral-50 border border-neutral-350 dark:bg-dark-400 dark:border-dark-300">
        <AddressIcon />
      </div>
    ),
  },
];

export function OnboardingStepsDialog({
  open,
  onOpenChange,
  onSelectStep,
  steps = defaultSteps,
}: OnboardingStepsDialogProps) {
  const [selectedStep, setSelectedStep] = useState<string | null>(null);

  const handleOpenChange = (value: boolean) => {
    onOpenChange(value);
    if (!value) setSelectedStep(null);
  };

  const handleDone = () => {
    if (selectedStep) {
      onSelectStep?.(selectedStep);
    }
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        showCloseButton
        closeButtonClassName="rounded-full bg-meristem-grey-75 dark:bg-dark-400 p-1.5 opacity-100"
      >
        <DialogHeader className="mt-6 text-left">
          <DialogTitle className="text-lg font-normal text-meristem-grey-900 dark:text-white">
            Complete Your Onboarding in these next steps
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-3">
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => {
                setSelectedStep(step.id);
                step.onClick?.();
              }}
              className={`flex w-full items-center gap-3 rounded-xl border p-4 transition-colors bg-neutral-800 hover:bg-meristem-grey-50 dark:bg-dark-500 dark:hover:bg-dark-400 ${
                selectedStep === step.id
                  ? "border-meristem-green"
                  : "border-neutral-350 dark:border-dark-300"
              }`}
            >
              {step.icon}
              <div className="flex-1 text-left">
                <p className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                  {step.title}
                </p>
                <p className="text-xs font-light text-meristem-grey-275 dark:text-dark-200">
                  {step.description}
                </p>
              </div>
              <ChevronRight className="size-5 text-meristem-grey-300 dark:text-dark-200" />
            </button>
          ))}
        </div>

        <Button
          disabled={!selectedStep}
          onClick={handleDone}
          className="mt-4 w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-neutral-50 hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:text-neutral-50 disabled:opacity-100 dark:bg-white dark:text-dark-750 dark:hover:bg-white/90 dark:disabled:bg-dark-400 dark:disabled:text-dark-200"
        >
          Done
        </Button>
      </DialogContent>
    </Dialog>
  );
}
