"use client";

import { FormPanel } from "@/components/onboarding/form-panel";
import SmileIDComponent from "@/components/smileid";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect, useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSmileIdWebSocket } from "@/hooks/use-smile-id-websocket";
import { SmileIdWebSocketData } from "@/lib/api/auth";
import { toast } from "sonner";

export function VerifyIdentityPageContent() {
  const router = useRouter();
  const tempBvn = useAuthStore((state) => state.tempBvn);
  const setSmileIdData = useAuthStore((state) => state.setSmileIdData);
  const setSecondarySmileIdData = useAuthStore((state) => state.setSecondarySmileIdData);
  const jointHolderType = useAuthStore((state) => state.jointHolderType);
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const [jobId, setJobId] = useState<string | null>(null);

  const isJointFlow = passwordFlowType === "joint-account";
  const returnPath = isJointFlow ? "/joint-account" : "/sign-up?type=individual";

  useEffect(() => {
    if (!tempBvn) {
      router.replace(returnPath);
    }
  }, [tempBvn, router, returnPath]);

  const handleWebSocketMessage = useCallback(
    (data: SmileIdWebSocketData) => {
      if (!data.response) return;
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
    [setSmileIdData, setSecondarySmileIdData, jointHolderType, isJointFlow, router, returnPath]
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

  const handleJobCreated = useCallback((newJobId: string) => {
    setJobId(newJobId);
  }, []);

  const handleError = useCallback(() => {
    router.push("/sign-up?type=individual");
  }, [router]);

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
        bvn={tempBvn}
        onJobCreated={handleJobCreated}
        onError={handleError}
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
