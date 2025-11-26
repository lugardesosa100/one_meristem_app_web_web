"use client";

import { PasswordResetOtpForm } from "@/components/onboarding/password-reset-otp-form";
import { OnboardingPageContent } from "@/components/onboarding/onboarding-page-content";
import { useAuthStore } from "@/lib/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function PasswordResetOtpPage() {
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
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-[#F2F2F2] 2xl:text-5xl">
            Password Reset
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            We&apos;ve sent a reset link to{" "}
            <span className="font-medium text-meristem-green dark:text-[#009E5D]">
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
