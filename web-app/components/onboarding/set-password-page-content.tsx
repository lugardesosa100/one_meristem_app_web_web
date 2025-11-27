"use client";

import { SetPasswordForm } from "./set-password-form";
import { OnboardingPageContent } from "./onboarding-page-content";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function SetPasswordPageContent() {
  const { tempEmail, passwordFlowType } = useAuthStore();
  const router = useRouter();

  const isForgotPasswordFlow = passwordFlowType === "forgot-password";

  useEffect(() => {
    if (!tempEmail || !passwordFlowType) {
      router.push("/sign-up");
    }
  }, [tempEmail, passwordFlowType, router]);

  if (!tempEmail || !passwordFlowType) {
    return null;
  }

  return (
    <OnboardingPageContent
      leftContent={
        <>
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-[#F2F2F2] 2xl:text-5xl">
            {isForgotPasswordFlow ? "Reset Your Password" : "Set Your Password"}
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            {isForgotPasswordFlow
              ? "Create a new password for your account"
              : "Secure your account with a strong password"}
          </p>
        </>
      }
      rightContent={
        <>
          <SetPasswordForm />
          <div className="mt-8 text-center lg:text-right">
            <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-medium text-meristem-green hover:underline dark:text-[#009E5D]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </>
      }
    />
  );
}

