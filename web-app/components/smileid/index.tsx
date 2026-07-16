"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api/auth";
import { toast } from "sonner";


export interface SmileIdentityWebConfig {
  token: string;
  product: string;
  callback_url: string;
  environment: string;
  partner_details: {
    partner_id: string;
    name: string;
    logo_url: string;
    policy_url: string;
    theme_color: string;
  };
  id_info?: Record<string, unknown>;
  partner_params?: Record<string, unknown>;
  // For smart_selfie products the SDK passes captured image data to onSuccess.
  // For biometric_kyc the callback fires with no arguments.
  onSuccess: (result?: { images?: { image: string; imageTypeId: number }[]; [key: string]: unknown }) => void;
  onClose: () => void;
  onError: (error: { message: string; data: unknown }) => void;
}

declare global {
  interface Window {
    SmileIdentity: (config: SmileIdentityWebConfig) => void;
  }
}

interface SmileIDComponentProps {
  idNumber: string;
  idType?: "BVN" | "NIN";
  email?: string;
  onJobCreated: (jobId: string, processKey: string) => void;
  onError?: (error: unknown) => void;
  existingUser?: boolean;
  secondary?: boolean;
  /** Query process key from query-existing; required when existingUser is true. */
  queryProcessKey?: string;
  /** Defaults to "SIGN_UP" (the onboarding flow); pass a different value for post-login KYC re-verification. */
  verificationType?: string;
  /** Numeric subsidiary id required by `users/onboard/*` endpoints; defaults to "1" (used by the onboarding flow, which has no subsidiary context yet). */
  subsidiaryId?: string;
}

function SmileIDComponentInner({
  idNumber,
  idType = "BVN",
  email,
  onJobCreated,
  onError,
  existingUser,
  secondary,
  queryProcessKey,
  verificationType = "SIGN_UP",
  subsidiaryId,
}: SmileIDComponentProps) {
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    const loadScript = () => {
      if (typeof window.SmileIdentity === "function") {
        console.log("✓ SmileID script is ready");
        return;
      }

      const existing = document.querySelector(`script[src="${process.env.NEXT_PUBLIC_SMILE_ID_CDN_URL}"]`);
      if (existing) {
        return;
      }

      const script = document.createElement("script");
      script.src = process.env.NEXT_PUBLIC_SMILE_ID_CDN_URL || "";
      script.async = true;
      
      script.onload = () => {
        if (typeof window.SmileIdentity === "function") {
          console.log("✓ SmileIdentity function is available");
        } else {
          console.warn("⚠ SmileID script loaded but SmileIdentity function not found on window");
        }
      };
      
      script.onerror = (error) => {
        toast.error("Failed to load verification service. Please refresh and try again.");
      };
      
      document.head.appendChild(script);
    };

    loadScript();

    // Retry after a short delay in case DOM isn't ready
    const retryTimeout = setTimeout(() => {
      if (typeof window.SmileIdentity !== "function") {
        console.log("Retrying script load...");
        loadScript();
      }
    }, 1000);

    return () => clearTimeout(retryTimeout);
  }, []);

  const handleStartVerification = async () => {
    setIsLoading(true);

    try {
      if (typeof window.SmileIdentity !== "function") {
        console.error("SmileIdentity not available on window");
        throw new Error("Verification service not loaded. Please refresh the page.");
      }

      const response = await authApi.getSmileIdWebToken(
        {
          idNumber,
          idType,
          verificationType,
          existingUser,
          secondary,
          key: existingUser ? queryProcessKey : undefined,
        },
        subsidiaryId
      );

      if (!response.data.status) {
        throw new Error("Failed to get verification token");
      }

      const { token, jobId, userId, message: processKey } = response.data;

      const timeoutId = setTimeout(() => {
        setIsLoading(false);
        toast.error("Verification session timed out. Please try again.");
      }, 120000);

      console.log("sfs", process.env.NEXT_PUBLIC_SMILE_ID_ENVIRONMENT);

      try {
        window.SmileIdentity({
          token,
          product: "biometric_kyc",
          callback_url: process.env.NEXT_PUBLIC_SMILE_ID_CALLBACK_URL ?? "",
          environment: process.env.NEXT_PUBLIC_SMILE_ID_ENVIRONMENT || "sandbox",
          partner_details: {
            partner_id: process.env.NEXT_PUBLIC_SMILE_ID_PARTNER_ID ?? "",
            name: "One Meristem",
            logo_url: process.env.NEXT_PUBLIC_SMILE_ID_LOGO_URL ?? "",
            policy_url: process.env.NEXT_PUBLIC_SMILE_ID_POLICY_URL ?? "",
            theme_color: "#19191B",
          },
          id_info: {
            NG: {
              [idType]: { id_number: idNumber },
            },
          },
          partner_params: {
            sandbox_result: "0",
            user_id: userId,
            user_email: email,
            user_key: processKey,
          },
          onSuccess: () => {
            clearTimeout(timeoutId);
            onJobCreated(jobId, processKey);
          },
          onClose: () => {
            clearTimeout(timeoutId);
            setIsLoading(false);
          },
          onError: (err) => {
            clearTimeout(timeoutId);
            setIsLoading(false);
            onError?.(new Error(err?.message ?? "SmileID verification failed"));
          },
        });
      } catch (smileError) {
        clearTimeout(timeoutId);
        console.error("Error calling SmileIdentity:", smileError);
        throw new Error(smileError instanceof Error ? smileError.message : "Failed to open verification modal");
      }
    } catch (error) {
      setIsLoading(false);
      const errorMsg = error instanceof Error ? error.message : "Failed to start verification. Please try again.";
      console.error("handleStartVerification error:", errorMsg, error);
      toast.error(errorMsg);
      onError?.(error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-4 p-8">
          <Spinner className="size-8" />
          <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            Initializing verification...
          </p>
        </div>
      ) : (
        <Button
          type="button"
          className="w-full"
          onClick={handleStartVerification}
        >
          Start Biometric Verification
        </Button>
      )}
    </div>
  );
}

const SmileIDComponent = dynamic(() => Promise.resolve(SmileIDComponentInner), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <Spinner className="size-8" />
      <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
        Loading verification...
      </p>
    </div>
  ),
});

export default SmileIDComponent;

