"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { Button } from "@/components/ui/button";
import { TravelAuthStep } from "./travel-auth-step";
import { BookingConfirmedDialog } from "./booking-confirmed-dialog";

type Step = "checkout" | "auth";

interface LineItem {
  label: string;
  value: string;
}

function generateBookingId(): string {
  return `RFO${Math.floor(10_000_000 + Math.random() * 89_999_999)}`;
}

interface TravelPurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: React.ReactNode;
  lineItems: LineItem[];
  totalValue: string;
  totalSubLabel?: string;
  bookingTitle: string;
  bookingBadge: string;
  bookingDateLabel: string;
  myTripsHref: string;
}

export function TravelPurchaseDialog({
  open,
  onOpenChange,
  summary,
  lineItems,
  totalValue,
  totalSubLabel,
  bookingTitle,
  bookingBadge,
  bookingDateLabel,
  myTripsHref,
}: TravelPurchaseDialogProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("checkout");
  const [agreed, setAgreed] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [bookingId, setBookingId] = useState(generateBookingId);

  const reset = () => {
    setStep("checkout");
    setAgreed(false);
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleVerified = () => {
    onOpenChange(false);
    reset();
    setBookingId(generateBookingId());
    setSuccessOpen(true);
  };

  return (
    <>
      <SideDialog open={open} onOpenChange={(next) => (!next ? handleClose() : onOpenChange(next))}>
        <SideDialogContent>
          <SideDialogHeader showBack={false} showClose onClose={handleClose}>
            <></>
          </SideDialogHeader>
          <SideDialogBody>
            {step === "checkout" && (
              <div className="space-y-6">
                <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Checkout</h2>

                {summary}

                <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 px-4 dark:divide-dark-500 dark:border-dark-500">
                  {lineItems.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4 py-3">
                      <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{item.label}</span>
                      <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{item.value}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Total Amount</p>
                      {totalSubLabel && (
                        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{totalSubLabel}</p>
                      )}
                    </div>
                    <span className="text-base font-semibold text-meristem-grey-700 dark:text-white">
                      {totalValue}
                    </span>
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-meristem-grey-500 dark:text-dark-200">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 size-4 shrink-0 rounded border-meristem-grey-300 dark:border-dark-400"
                  />
                  <span>
                    By proceeding, you agree to our{" "}
                    <span className="text-msbl-green-750 underline dark:text-msbl-green">
                      Terms of Use, Privacy policy
                    </span>{" "}
                    and cancellation policy
                  </span>
                </label>

                <Button
                  type="button"
                  disabled={!agreed}
                  onClick={() => setStep("auth")}
                  className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
                >
                  Complete Purchase
                </Button>
              </div>
            )}

            {step === "auth" && <TravelAuthStep onVerified={handleVerified} />}
          </SideDialogBody>
        </SideDialogContent>
      </SideDialog>

      <BookingConfirmedDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        bookingId={bookingId}
        title={bookingTitle}
        badge={bookingBadge}
        dateLabel={bookingDateLabel}
        onGoToTrips={() => {
          setSuccessOpen(false);
          router.push(myTripsHref);
        }}
      />
    </>
  );
}
