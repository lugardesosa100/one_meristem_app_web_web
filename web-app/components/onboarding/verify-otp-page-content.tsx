"use client";

import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";
import { FormPanel } from "./form-panel";
import { VerifyOtpForm } from "./verify-otp-form";
import { ExistingCustomerOtpForm } from "./existing-customer-otp-form";
import { SecondaryJointOtpForm } from "./secondary-joint-otp-form";
import { toast } from "sonner";
import { useSendOtp } from "@/hooks/use-auth";
import { OtpType } from "@/lib/enums";

export function VerifyOtpPageContent() {
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setPasswordFlowType = useAuthStore((state) => state.setPasswordFlowType);
  const setOnboarding = useAuthStore((state) => state.setOnboarding);
  const router = useRouter();
  const checkCount = useRef(0);
  const secondaryInitialized = useRef(false);
  const urlParams = useMemo(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search);
  }, []);

  // Detect secondary joint account flow from URL params
  const urlEmail = urlParams?.get("email") ?? null;
  const urlFlow = urlParams?.get("flow") ?? null;
  const isSecondaryFromUrl = urlFlow === "secondary-joint-account" && !!urlEmail;

  // For non-secondary flows, track readiness via state
  const [isStoreReady, setIsStoreReady] = useState(() => {
    if (passwordFlowType === "existing-customer" || passwordFlowType === "secondary-joint-account") {
      return !!passwordFlowType;
    }
    return !!(tempEmail && passwordFlowType);
  });

  // Secondary flow is ready once the store has been initialized by the effect
  const isReady = isSecondaryFromUrl
    ? passwordFlowType === "secondary-joint-account" && !!tempEmail
    : isStoreReady;

  const { mutate: sendSecondaryOtp } = useSendOtp(OtpType.SECONDARY_EMAIL_VERIFICATION);

  // Initialize secondary joint account flow from URL params
  useEffect(() => {
    if (isSecondaryFromUrl && !secondaryInitialized.current) {
      secondaryInitialized.current = true;
      setTempEmail(urlEmail);
      setPasswordFlowType("secondary-joint-account");
      setOnboarding(true);

      // Auto-send OTP to secondary holder's email
      sendSecondaryOtp(
        { recipient: urlEmail },
        {
          onSuccess: () => {
            toast.success("Verification code sent to your email");
          },
        }
      );
    }
  }, [isSecondaryFromUrl, urlEmail, setTempEmail, setPasswordFlowType, setOnboarding, sendSecondaryOtp]);

  const isJointAccountFlow = passwordFlowType === "joint-account";
  const isSecondaryJointAccountFlow = passwordFlowType === "secondary-joint-account";
  const isSignUpFlow = passwordFlowType === "signup";
  const isExistingCustomerFlow = passwordFlowType === "existing-customer";

  useEffect(() => {
    if (isReady || isSecondaryFromUrl) return;

    const checkState = () => {
      checkCount.current += 1;
      const state = useAuthStore.getState();

      const hasRequiredState = state.passwordFlowType === "existing-customer" || state.passwordFlowType === "secondary-joint-account"
        ? !!state.passwordFlowType
        : !!(state.tempEmail && state.passwordFlowType);

      if (hasRequiredState) {
        setIsStoreReady(true);
      } else if (checkCount.current >= 5) {
        toast.error("Session expired. Please try again.");
        const redirectPath = state.passwordFlowType === "existing-customer"
          ? "/existing-customer"
          : state.passwordFlowType === "secondary-joint-account"
            ? "/customer-preference"
            : "/sign-up";
        router.replace(redirectPath);
      } else {
        setTimeout(checkState, 200);
      }
    };

    const timeoutId = setTimeout(checkState, 100);
    return () => clearTimeout(timeoutId);
  }, [router, isReady, isSecondaryFromUrl]);

  if (!isReady) {
    return null;
  }

  const currentEmail = tempEmail || urlEmail;

  if (isExistingCustomerFlow) {
    return <ExistingCustomerOtpForm />;
  }

  if (isSecondaryJointAccountFlow && !isSecondaryFromUrl) {
    return <SecondaryJointOtpForm />;
  }

  if (isJointAccountFlow || isSecondaryJointAccountFlow || isSignUpFlow) {
    return (
      <FormPanel>
        <div className="mb-6 space-y-2">
          <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-dark-50">
            OTP Verification
          </h1>
          <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
            Enter the verification code we just sent to{" "}
            <span className="font-medium text-meristem-green dark:text-dark-green-200">
              {currentEmail}
            </span>
          </p>
        </div>
        <VerifyOtpForm skipAnimatedWrapper />
      </FormPanel>
    );
  }

  return (
    <FormPanel>
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-medium text-meristem-grey-650 dark:text-dark-50">
          Password Reset
        </h1>
        <p className="text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
          A reset code has been sent to{" "}
          <span className="font-medium text-meristem-green dark:text-dark-green-200">
            {tempEmail}
          </span>
        </p>
      </div>
      <VerifyOtpForm skipAnimatedWrapper />
    </FormPanel>
  );
}
