"use client";

import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { OnboardingPageContent } from "./onboarding-page-content";
import { VerifyOtpForm } from "./verify-otp-form";
import { toast } from "sonner";

export function VerifyOtpPageContent() {
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const router = useRouter();
  const [isReady, setIsReady] = useState(
    () => !!(tempEmail && passwordFlowType)
  );
  const checkCount = useRef(0);

  const isSignUpFlow = passwordFlowType === "signup";
  const isForgotPasswordFlow = passwordFlowType === "forgot-password";

  useEffect(() => {
    if (isReady) return;

    const checkState = () => {
      checkCount.current += 1;
      const state = useAuthStore.getState();

      if (state.tempEmail && state.passwordFlowType) {
        setIsReady(true);
      } else if (checkCount.current >= 5) {
        toast.error("Email not found. Please sign up again.");
        router.replace("/sign-up");
      } else {
        setTimeout(checkState, 200);
      }
    };

    const timeoutId = setTimeout(checkState, 100);
    return () => clearTimeout(timeoutId);
  }, [router, isReady]);

  if (!isReady) {
    return null;
  }

  const getTitle = () => {
    if (isSignUpFlow) return "Verify Your Email";
    if (isForgotPasswordFlow) return "Password Reset";
    return "Verify OTP";
  };

  const getDescription = () => {
    if (isSignUpFlow) {
      return (
        <>
          We&apos;ve sent a verification code to{" "}
          <span className="font-medium text-meristem-green dark:text-dark-green-200">
            {tempEmail}
          </span>
          . Enter the 4-digit code to verify your email
        </>
      );
    }
    if (isForgotPasswordFlow) {
      return (
        <>
          We&apos;ve sent a reset code to{" "}
          <span className="font-medium text-meristem-green dark:text-dark-green-200">
            {tempEmail}
          </span>
          . Enter the 4-digit code from the email to continue
        </>
      );
    }
    return "Enter the verification code";
  };

  return (
    <OnboardingPageContent
      leftContent={
        <>
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-dark-50 2xl:text-5xl">
            {getTitle()}
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            {getDescription()}
          </p>
        </>
      }
      rightContent={<VerifyOtpForm />}
    />
  );
}
