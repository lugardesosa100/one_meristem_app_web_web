"use client";

import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormPanel } from "./form-panel";
import { VerifyPhoneForm } from "./verify-phone-form";
import { ExistingCustomerPhoneOtpForm } from "./existing-customer-phone-otp-form";
import { SecondaryJointPhoneOtpForm } from "./secondary-joint-phone-otp-form";

export function VerifyPhonePageContent() {
  const router = useRouter();
  const tempPhone = useAuthStore((state) => state.tempPhone);
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);

  const isExistingCustomerFlow = passwordFlowType === "existing-customer";
  const isSecondaryJointFlow = passwordFlowType === "secondary-joint-account";

  useEffect(() => {
    if (!tempPhone || !passwordFlowType) {
      router.replace(
        isExistingCustomerFlow
          ? "/existing-customer"
          : isSecondaryJointFlow
            ? "/customer-preference"
            : passwordFlowType === "joint-account"
              ? "/joint-account"
              : "/sign-up"
      );
    }
  }, [tempPhone, passwordFlowType, isExistingCustomerFlow, isSecondaryJointFlow, router]);

  if (!tempPhone || !passwordFlowType) {
    return null;
  }

  if (isExistingCustomerFlow) {
    return <ExistingCustomerPhoneOtpForm />;
  }

  if (isSecondaryJointFlow) {
    return <SecondaryJointPhoneOtpForm />;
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
