"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { InvestmentProfileDialog } from "@/components/dashboard/investment-profile-dialog";
import { RiskAssessmentDialog } from "@/components/dashboard/risk-assessment-dialog";

interface InvestmentStyleBannerProps {
  title?: string;
  description?: string;
  buttonLabel?: string;
  onAction?: () => void;
}

export function InvestmentStyleBanner({
  title = "Know Your Investment Style",
  description = "Learn your risk appetite to access tailored funds",
  buttonLabel = "Take Assessment",
  onAction,
}: InvestmentStyleBannerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assessmentOpen, setAssessmentOpen] = useState(false);

  const handleClick = () => {
    if (onAction) {
      onAction();
    } else {
      setDialogOpen(true);
    }
  };

  const handleTakeAssessment = () => {
    setDialogOpen(false);
    // Small delay to let the profile dialog close before opening assessment
    setTimeout(() => setAssessmentOpen(true), 200);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="rounded-2xl bg-mwml-purple-250 px-4 py-4 dark:bg-msbl-green/10 lg:px-6 lg:py-6"
      >
        <h3 className="text-sm font-normal text-meristem-grey-900 dark:text-white lg:text-lg">
          {title}
        </h3>
        <p className="mt-1 text-xs font-light text-meristem-grey-500 dark:text-meristem-grey-300 lg:text-sm">
          {description}
        </p>
        <Button
          onClick={handleClick}
          className="mt-3 w-full rounded-xl bg-dark-750 py-5 text-xs font-normal text-white hover:bg-msbl-green-850/90 lg:mt-4 lg:py-6 lg:text-sm"
        >
          {buttonLabel}
        </Button>
      </motion.div>

      <InvestmentProfileDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onTakeAssessment={handleTakeAssessment}
      />

      <RiskAssessmentDialog
        open={assessmentOpen}
        onOpenChange={setAssessmentOpen}
      />
    </>
  );
}
