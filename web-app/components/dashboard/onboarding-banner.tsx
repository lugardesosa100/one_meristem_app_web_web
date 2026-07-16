"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  OnboardingStepsDialog,
  defaultSteps,
  phoneVerificationStep,
} from "@/components/dashboard/onboarding-steps-dialog";
import { PhoneVerificationModal } from "@/components/dashboard/phone-verification-modal";
import { useAuth } from "@/hooks/use-auth";

interface OnboardingBannerProps {
  title?: string;
  description?: string;
  buttonLabel?: string;
  onAction?: () => void;
}

export function OnboardingBanner({
  title = "Complete Your Onboarding",
  description = "Complete the next steps to fully activate your investment account",
  buttonLabel,
  onAction,
}: OnboardingBannerProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [stepsDialogOpen, setStepsDialogOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);

  const steps = useMemo(() => {
    return user?.phoneNumberVerified ? defaultSteps : [phoneVerificationStep, ...defaultSteps];
  }, [user?.phoneNumberVerified]);

  const resolvedButtonLabel = useMemo(() => {
    if (buttonLabel) return buttonLabel;
    const stepTitles = steps.map((step) => step.title).join(", ");
    return `Next Step: ${stepTitles}`;
  }, [buttonLabel, steps]);

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else {
      setStepsDialogOpen(true);
    }
  };

  const handleSelectStep = (stepId: string) => {
    if (stepId === "address") {
      router.push("/mwml/proof-of-address");
    } else if (stepId === "phone") {
      setPhoneModalOpen(true);
    } else if (stepId === "nin") {
      router.push("/mwml/profile/verification-status/nin");
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl bg-error-75 px-4 py-4 dark:bg-error/10 lg:px-6 lg:py-6"
      >
        <h3 className="text-sm font-normal text-meristem-grey-900 dark:text-white lg:text-lg">
          {title}
        </h3>
        <p className="mt-1 font-light text-xs text-meristem-grey-500 dark:text-meristem-grey-300 lg:text-sm">
          {description}
        </p>
        <Button
          onClick={handleAction}
          className="mt-3 w-full rounded-xl bg-error py-5 text-xs font-normal text-white hover:bg-error/90 lg:mt-4 lg:py-6 lg:text-sm"
        >
          {resolvedButtonLabel}
        </Button>
      </motion.div>

      <OnboardingStepsDialog
        open={stepsDialogOpen}
        onOpenChange={setStepsDialogOpen}
        onSelectStep={handleSelectStep}
        steps={steps}
      />

      <PhoneVerificationModal open={phoneModalOpen} onOpenChange={setPhoneModalOpen} />
    </>
  );
}
