"use client";

import { FormPanel } from "@/components/onboarding/form-panel";
import SmileIDComponent from "@/components/smileid";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect, useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSmileIdWebSocket } from "@/hooks/use-smile-id-websocket";
import { SmileIdWebSocketData, authApi } from "@/lib/api/auth";
import { OtpType } from "@/lib/enums";
import { toast } from "sonner";

export function VerifyIdentityPageContent() {
  const router = useRouter();
  const tempBvn = useAuthStore((state) => state.tempBvn);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setTempPhone = useAuthStore((state) => state.setTempPhone);
  const setSmileIdData = useAuthStore((state) => state.setSmileIdData);
  const setSecondarySmileIdData = useAuthStore((state) => state.setSecondarySmileIdData);
  const setSmileIdCompleted = useAuthStore((state) => state.setSmileIdCompleted);
  const setOnboardingProcessKey = useAuthStore((state) => state.setOnboardingProcessKey);
  const queryProcessKey = useAuthStore((state) => state.queryProcessKey);
  const setQueryProcessKey = useAuthStore((state) => state.setQueryProcessKey);
  const jointHolderType = useAuthStore((state) => state.jointHolderType);
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const [jobId, setJobId] = useState<string | null>(null);

  const isJointFlow = passwordFlowType === "joint-account";
  const isExistingCustomerFlow = passwordFlowType === "existing-customer";
  const isSecondaryJointFlow = passwordFlowType === "secondary-joint-account";
  const isPrimaryJointFlow = isJointFlow && jointHolderType === "primary";
  // Individual signup and primary joint signup don't wait for websocket callbacks
  const isSmileSubmissionOnlyFlow =
    (!isJointFlow && !isExistingCustomerFlow && !isSecondaryJointFlow)
    || isPrimaryJointFlow;
  const returnPath = isExistingCustomerFlow
    ? "/existing-customer"
    : isSecondaryJointFlow
      ? "/secondary"
      : isJointFlow
        ? "/joint-account"
        : "/sign-up?type=individual";

  useEffect(() => {
    if (!tempBvn) {
      router.replace(returnPath);
    }
  }, [tempBvn, router, returnPath]);

  const handleWebSocketMessage = useCallback(
    (data: SmileIdWebSocketData) => {
      if (!data.response) return;

      if (isExistingCustomerFlow || isSecondaryJointFlow) {
        const email = data.response.email;
        const phone = data.response.phoneNumber;
        if (email) setTempEmail(email);
        if (phone) setTempPhone(phone);
        toast.success("Identity verified successfully");

        const otpType = isSecondaryJointFlow
          ? OtpType.SECONDARY_EMAIL_VERIFICATION
          : OtpType.EXISTING_EMAIL_VERIFICATION;

        const recipientEmail = email || tempEmail;

        if (!recipientEmail) {
          toast.error("Email not found. Please try again.");
          return;
        }

        authApi
          .sendOtp({
            otpType,
            recipient: recipientEmail,
          })
          .then(() => {
            router.push("/verify-otp");
          })
          .catch(() => {
            toast.error("Failed to send verification code. Please try again.");
          });
        return;
      }

      const smileData = {
        firstName: data.response.firstName,
        middleName: data.response.middleName,
        lastName: data.response.lastName,
        phoneNumber: data.response.phoneNumber,
        email: data.response.email,
      };
      if (isJointFlow && jointHolderType === "secondary") {
        setSecondarySmileIdData(smileData);
      } else {
        setSmileIdData(smileData);
      }
      toast.success("Identity verified successfully");
      router.push(returnPath);
    },
    [setSmileIdData, setSecondarySmileIdData, setTempEmail, setTempPhone, jointHolderType, isJointFlow, isExistingCustomerFlow, isSecondaryJointFlow, tempEmail, router, returnPath]
  );

  const handleWebSocketError = useCallback(() => {
    toast.error("Verification connection failed. Please try again.");
    setJobId(null);
  }, []);

  const { isConnected, isWaiting } = useSmileIdWebSocket({
    jobId,
    onMessage: handleWebSocketMessage,
    onError: handleWebSocketError,
  });

  const handleJobCreated = useCallback((newJobId: string, processKey: string) => {
    setOnboardingProcessKey(processKey);
    if (isExistingCustomerFlow) {
      setQueryProcessKey(null);
    }
    if (isSmileSubmissionOnlyFlow) {
      // For individual signup and primary joint signup, SmileID submission is enough
      setSmileIdCompleted(true);
      toast.success("Identity verified successfully");
      router.push(returnPath);
      return;
    }
    setJobId(newJobId);
  }, [isSmileSubmissionOnlyFlow, isExistingCustomerFlow, setSmileIdCompleted, setOnboardingProcessKey, setQueryProcessKey, router, returnPath]);

  const handleError = useCallback(() => {
    router.push(returnPath);
  }, [router, returnPath]);

  // DEV ONLY: Simulate SmileID callback for existing-customer flow
  // In test environment, real BVNs won't trigger a SmileID callback,
  // so we manually call the backend callback endpoint to get the websocket response
  useEffect(() => {
    if (
      process.env.NEXT_PUBLIC_SIMULATE_SMILE_CALLBACK === "true" &&
      isExistingCustomerFlow &&
      isConnected &&
      jobId &&
      tempBvn
    ) {
      authApi
        .simulateSmileIdCallback({
          jobId,
          bvn: tempBvn,
          email: tempEmail || "",
        })
        .then(() => {
          console.log("[DEV] SmileID callback simulated for", passwordFlowType, "flow");
        })
        .catch((err) => {
          console.error("[DEV] Failed to simulate SmileID callback:", err);
        });
    }
  }, [isExistingCustomerFlow, isSecondaryJointFlow, isConnected, jobId, tempBvn, tempEmail, passwordFlowType]);

  if (!tempBvn) return null;

  // After SmileID is done and we're waiting for WebSocket response
  if (jobId) {
    return (
      <FormPanel>
        <div className="flex flex-col items-center justify-center gap-4 p-8">
          <Spinner className="size-8" />
          <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            {isConnected
              ? "Waiting for verification result..."
              : "Connecting to verification service..."}
          </p>
          {isWaiting && (
            <p className="text-xs text-meristem-grey-300 dark:text-meristem-grey-400">
              This may take a moment
            </p>
          )}
        </div>
      </FormPanel>
    );
  }

  return (
    <FormPanel>
      <div className="mb-6 space-y-2 text-center">
        <h1 className="text-2xl font-medium text-meristem-grey-700 dark:text-dark-50">
          Biometric Verification
        </h1>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Complete the liveness check to verify your identity
        </p>
      </div>

      <SmileIDComponent
        idNumber={tempBvn}
        idType="BVN"
        email={tempEmail ?? undefined}
        onJobCreated={handleJobCreated}
        onError={handleError}
        existingUser={isExistingCustomerFlow}
        secondary={isSecondaryJointFlow}
        queryProcessKey={queryProcessKey ?? undefined}
      />

      <div className="mt-4">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </FormPanel>
  );
}
