"use client";

import { motion } from "motion/react";
import { ReactNode, useEffect } from "react";
import { staggerContainer, staggerItem } from "./animation-variants";
import { useOnboardingContext } from "./onboarding-layout-client";

export function OnboardingPageContent({
  leftContent,
  rightContent,
}: {
  leftContent: ReactNode;
  rightContent: ReactNode;
}) {
  const { setLeftContent } = useOnboardingContext();

  useEffect(() => {
    setLeftContent(leftContent);
    return () => setLeftContent(null);
  }, [leftContent, setLeftContent]);

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate">
      <motion.div variants={staggerItem}>{rightContent}</motion.div>
    </motion.div>
  );
}
