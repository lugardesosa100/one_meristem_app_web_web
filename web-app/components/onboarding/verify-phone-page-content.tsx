"use client";

import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormPanel } from "./form-panel";
import { VerifyPhoneForm } from "./verify-phone-form";

export function VerifyPhonePageContent() {
  const router = useRouter();
  const tempPhone = useAuthStore((state) => state.tempPhone);
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);

  useEffect(() => {
    if (!tempPhone || !passwordFlowType) {
      router.replace(passwordFlowType === "joint-account" ? "/joint-account" : "/sign-up");
    }
  }, [tempPhone, passwordFlowType, router]);

  if (!tempPhone || !passwordFlowType) {
    return null;
  }

  return (
    <FormPanel>
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-dark-50">
          Phone Number Verification
        </h1>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Enter the verification code we just sent to your registered phone
          number
        </p>
      </div>
      <VerifyPhoneForm />
    </FormPanel>
  );
}
