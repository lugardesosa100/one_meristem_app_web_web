import { ChangePhonePageContent } from "@/components/onboarding/change-phone-page-content";
import { Suspense } from "react";

export default function ChangePhonePage() {
  return (
    <Suspense>
      <ChangePhonePageContent />
    </Suspense>
  );
}
