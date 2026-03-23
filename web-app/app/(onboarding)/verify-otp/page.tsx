import { VerifyOtpPageContent } from "@/components/onboarding/verify-otp-page-content";
import { Suspense } from "react";

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtpPageContent />
    </Suspense>
  );
}
