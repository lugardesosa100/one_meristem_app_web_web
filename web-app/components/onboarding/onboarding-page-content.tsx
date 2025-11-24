"use client";

import { ReactNode, useEffect } from "react";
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

  return <>{rightContent}</>;
}
