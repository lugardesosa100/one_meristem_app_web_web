import { VerifyPhonePageContent } from "@/components/onboarding/verify-phone-page-content";
import { Suspense } from "react";

export default function VerifyPhonePage() {
  return (
    <Suspense>
      <VerifyPhonePageContent />
    </Suspense>
  );
}
