import { SecondaryOnboardingPageContent } from "@/components/onboarding/secondary-onboarding-page-content";
import { Suspense } from "react";

export default function SecondaryPage() {
  return (
    <Suspense>
      <SecondaryOnboardingPageContent />
    </Suspense>
  );
}
