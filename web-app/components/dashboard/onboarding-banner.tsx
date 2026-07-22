"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  OnboardingStepsDialog,
  defaultSteps,
  phoneVerificationStep,
  type OnboardingStep,
} from "@/components/dashboard/onboarding-steps-dialog";
import { PhoneVerificationModal } from "@/components/dashboard/phone-verification-modal";
import { useAuth } from "@/hooks/use-auth";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { useVerificationStatus } from "@/hooks/use-verification-status";

interface OnboardingBannerProps {
  title?: string;
  description?: string;
  buttonLabel?: string;
  onAction?: () => void;
}

/**
 * GET /users/base's userInstrumentResponses (matched by subsidiary code) says whether KYC is
 * done for the subsidiary the user is currently in — that's what gates the banner entirely.
 * GET /users/onboard (via useVerificationStatus) then says which of the remaining processes
 * (nin/address) are still outstanding, so the banner only lists what's actually left to do.
 * Shared by the component and by `useOnboardingBannerVisible` so callers can skip rendering the
 * <BannerItem> wrapper entirely instead of it collapsing to an empty slide.
 */
function useOnboardingBannerData() {
  const { user } = useAuth();
  const { subsidiary } = useSubsidiary();
  const { verificationTasks } = useVerificationStatus();

  const hasCompletedKycForSubsidiary = user?.userInstruments?.find(
    (instrument) => instrument.code === subsidiary.shortName
  )?.kycCompleted;

  const ninTask = verificationTasks.find((task) => task.id === "nin");
  const addressTask = verificationTasks.find((task) => task.id === "address");

  const steps = useMemo(() => {
    const result: OnboardingStep[] = [];
    if (!user?.phoneNumberVerified) result.push(phoneVerificationStep);
    const ninStep = defaultSteps.find((step) => step.id === "nin");
    const addressStep = defaultSteps.find((step) => step.id === "address");
    if (ninStep && ninTask && !ninTask.completed) result.push(ninStep);
    if (addressStep && addressTask && !addressTask.completed) result.push(addressStep);
    return result;
  }, [user?.phoneNumberVerified, ninTask, addressTask]);

  const isVisible = !!user && !hasCompletedKycForSubsidiary && steps.length > 0;

  return { user, steps, isVisible };
}

/** Lets a page decide whether to render the <BannerItem> wrapper at all, avoiding an empty slide. */
export function useOnboardingBannerVisible(): boolean {
  return useOnboardingBannerData().isVisible;
}

export function OnboardingBanner({
  title = "Complete Your Onboarding",
  description = "Complete the next steps to fully activate your investment account",
  buttonLabel,
  onAction,
}: OnboardingBannerProps) {
  const router = useRouter();
  const { steps, isVisible } = useOnboardingBannerData();
  const [stepsDialogOpen, setStepsDialogOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);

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

  if (!isVisible) {
    return null;
  }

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
