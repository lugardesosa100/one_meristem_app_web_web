"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useShareAllData } from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";

interface DataSharingConsentModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DataSharingConsentModal({
  open,
  onOpenChange,
}: DataSharingConsentModalProps) {
  const router = useRouter();
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const { mutate: shareAllData, isPending } = useShareAllData();

  const redirectPath =
    passwordFlowType === "joint-account" || passwordFlowType === "secondary-joint-account"
      ? "/sign-in?type=joint"
      : "/sign-in";

  const [dataSharing, setDataSharing] = useState(false);
  const [marketingDataSharing, setMarketingDataSharing] = useState(false);
  const [aiAndAnalyticsDataSharing, setAiAndAnalyticsDataSharing] = useState(false);

  const handleSubmit = (rejectAll: boolean) => {
    shareAllData(
      {
        userEmail: tempEmail || "",
        dataSharing: rejectAll ? false : dataSharing,
        marketingDataSharing: rejectAll ? false : marketingDataSharing,
        aiAndAnalyticsDataSharing: rejectAll ? false : aiAndAnalyticsDataSharing,
      },
      {
        onSuccess: () => {
          onOpenChange?.(false);
          router.push(redirectPath);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-0">
          <DialogTitle className="text-xl font-semibold text-meristem-grey-700 dark:text-dark-50">
            Data Sharing Consent Form
          </DialogTitle>
          <button
            onClick={() => {
              onOpenChange?.(false);
              router.push(redirectPath);
            }}
            className="rounded-full p-1 hover:bg-meristem-grey-100 dark:hover:bg-dark-350 transition-colors"
          >
            <X className="size-5 text-meristem-grey-400 dark:text-meristem-grey-300" />
          </button>
        </div>

        {/* Description */}
        <div className="px-6 pt-4">
          <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300 leading-relaxed">
            To deliver integrated financial services, enhance your experience and
            provide you with relevant products and services we may share your
            details with our licensed subsidiaries within the Meristem Group.
          </p>
          <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300 mt-1">
            Please indicate your preference below:
          </p>
        </div>

        {/* Consent options */}
        <div className="px-6 pt-6 space-y-0">
          <label className="flex items-start gap-3 py-4 dark:border-dark-350 cursor-pointer">
            <Checkbox
              checked={dataSharing}
              onCheckedChange={(checked) => setDataSharing(checked === true)}
              className="mt-0.5"
            />
            <span className="text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-200 leading-relaxed">
              I consent to my details being shared within the Group for delivering
              integrated financial services, group-wide compliance and consolidated
              account management.
            </span>
          </label>

          <label className="flex items-start gap-3 py-4  dark:border-dark-350 cursor-pointer">
            <Checkbox
              checked={marketingDataSharing}
              onCheckedChange={(checked) => setMarketingDataSharing(checked === true)}
              className="mt-0.5"
            />
            <span className="text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-200 leading-relaxed">
              I consent to my details being shared within the Group for the purpose
              of receiving information about relevant products, services, and offers
              from licensed subsidiaries.
            </span>
          </label>

          <label className="flex items-start gap-3 py-4 dark:border-dark-350 cursor-pointer">
            <Checkbox
              checked={aiAndAnalyticsDataSharing}
              onCheckedChange={(checked) => setAiAndAnalyticsDataSharing(checked === true)}
              className="mt-0.5"
            />
            <span className="text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-200 leading-relaxed">
              I consent to my details being shared within the Group for service
              improvement, internal analytics, product development, and customer
              experience enhancement.
            </span>
          </label>
        </div>

        {/* Privacy notice */}
        <div className="px-6 pt-4">
          <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
            You can withdraw consent anytime. Please see our{" "}
            <a
              href="/privacy-policy"
              className="text-meristem-grey-425 dark:text-dark-green-200 underline font-light"
            >
              Privacy Policy
            </a>{" "}
            for details.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 p-6">
          <Button
            variant="outline"
            onClick={() => handleSubmit(true)}
            disabled={isPending}
            className="flex-1 h-12 font-normal rounded-md border-meristem-grey-200 dark:border-dark-350 text-sm font-medium text-meristem-grey-425 dark:text-meristem-grey-200 hover:bg-meristem-grey-50 dark:hover:bg-dark-350"
          >
            {isPending ? (
              <>
                <Spinner className="size-4" />
                Processing...
              </>
            ) : (
              "Reject All"
            )}
          </Button>
          <Button
            onClick={() => handleSubmit(false)}
            disabled={isPending}
            className="flex-1 h-12 font-normal rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-700/90 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90"
          >
            {isPending ? (
              <>
                <Spinner className="size-4" />
                Processing...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
