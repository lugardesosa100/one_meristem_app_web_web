"use client";

import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { OnboardingPageContent } from "./onboarding-page-content";
import { PasswordResetOtpForm } from "./password-reset-otp-form";

export function PasswordResetOtpPageContent() {
  const { tempEmail } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!tempEmail) {
      router.push("/forgot-password");
    }
  }, [tempEmail, router]);

  if (!tempEmail) {
    return null;
  }

  return (
    <OnboardingPageContent
      leftContent={
        <>
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-dark-50 2xl:text-5xl">
            Password Reset
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            We&apos;ve sent a reset link to{" "}
            <span className="font-medium text-meristem-green dark:text-dark-green-200">
              {tempEmail}
            </span>
            . Enter the 4-digit code from the email to continue
          </p>
        </>
      }
      rightContent={<PasswordResetOtpForm />}
    />
  );
}
