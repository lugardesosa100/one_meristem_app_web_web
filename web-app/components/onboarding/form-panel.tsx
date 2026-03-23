"use client";

import { ReactNode, useEffect } from "react";
import { useOnboardingContext } from "./onboarding-layout-client";
import { AnimatedForm } from "./animated-form";

interface FormPanelProps {
  children: ReactNode;
}

export function FormPanel({ children }: FormPanelProps) {
  const { setFormSide } = useOnboardingContext();

  useEffect(() => {
    setFormSide("left");
    return () => setFormSide("right");
  }, [setFormSide]);

  return <AnimatedForm>{children}</AnimatedForm>;
}
