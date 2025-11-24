"use client";

import { ReactNode, useEffect } from "react";
import { motion } from "motion/react";
import { useOnboardingContext } from "./onboarding-layout-client";
import { staggerContainer, staggerItem } from "./animation-variants";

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
