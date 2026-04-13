"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui/spinner";
import { useSmileIDKyc } from "@/hooks/use-auth";
import { VerificationType } from "@/lib/enums";

interface SmileIDComponentProps {
  bvn: string;
  onJobCreated: (jobId: string) => void;
  onError?: (error: unknown) => void;
  existingUser?: boolean;
  secondary?: boolean;
}

function SmileIDComponentInner({ bvn, onJobCreated, onError, existingUser, secondary }: SmileIDComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { mutate: submitKyc, isPending: isSubmitting } = useSmileIDKyc();
  const callbacksRef = useRef({ bvn, onJobCreated, onError, submitKyc, existingUser, secondary });
  callbacksRef.current = { bvn, onJobCreated, onError, submitKyc, existingUser, secondary };

  useEffect(() => {
    let smartCamera: HTMLElement | null = null;
    let cancelled = false;

    const handlePublish = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const { images } = detail;
      const { bvn: currentBvn, submitKyc: currentSubmitKyc, onJobCreated: currentOnJobCreated, onError: currentOnError, existingUser: currentExistingUser, secondary: currentSecondary } = callbacksRef.current;

      currentSubmitKyc(
        {
          verificationType: VerificationType.SIGN_UP,
          bvn: currentBvn,
          // investmentRequirementId: 1,
          ...(currentExistingUser ? { existingUser: true } : {}),
          ...(currentSecondary ? { secondary: true } : {}),
          images: images.map((img: { image_type_id: number; image: string }) => ({
            image: img.image,
            imageTypeId: img.image_type_id,
          })),
          partnerParams: {
            jobType: 1, // BIOMETRIC_KYC
            sandboxResult: "0",
          },
        },
        {
          onSuccess: (response) => {
            if (response.data.success) {
              currentOnJobCreated(response.data.message);
            } else {
              currentOnError?.(new Error(response.data.message || "SmileID verification failed"));
            }
          },
          onError: (error) => {
            currentOnError?.(error);
          },
        }
      );
    };

    const loadComponent = async () => {
      await import("@smileid/web-components/smart-camera-web");

      if (cancelled || !containerRef.current) return;

      // Ensure no duplicate elements
      containerRef.current.innerHTML = "";

      smartCamera = document.createElement("smart-camera-web");
      containerRef.current.appendChild(smartCamera);

      smartCamera.addEventListener("smart-camera-web.publish", handlePublish);
    };

    loadComponent();

    return () => {
      cancelled = true;
      if (smartCamera) {
        smartCamera.removeEventListener("smart-camera-web.publish", handlePublish);
        smartCamera.remove();
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {isSubmitting ? (
        <div className="flex flex-col items-center justify-center gap-4 p-8">
          <Spinner className="size-8" />
          <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            Processing biometric data...
          </p>
        </div>
      ) : (
        <div ref={containerRef} />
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

