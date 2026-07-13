"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Lock, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { MyOfferRecord } from "@/data/my-offers-mock-data";

type Step = "shares" | "review" | "success";

interface AddUnitsFlowProps {
  offer: MyOfferRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddUnitsFlow({ offer, open, onOpenChange }: AddUnitsFlowProps) {
  const [step, setStep] = useState<Step>("shares");
  const [numberOfShares, setNumberOfShares] = useState("");

  const resetAndClose = () => {
    onOpenChange(false);
    setStep("shares");
    setNumberOfShares("");
  };

  const sharesApplied = useMemo(() => {
    const shares = parseFloat(numberOfShares.replace(/,/g, "")) || 64_325;
    return shares.toLocaleString("en-NG");
  }, [numberOfShares]);

  const valuePaid = useMemo(() => {
    const shares = parseFloat(numberOfShares.replace(/,/g, "")) || 64_325;
    const price = offer?.pricePerShare ?? 10.5;
    return `₦${(shares * price).toLocaleString("en-NG")}`;
  }, [numberOfShares, offer?.pricePerShare]);

  if (!offer) return null;

  return (
    <>
      <SideDialog open={open && step !== "success"} onOpenChange={(next) => !next && resetAndClose()}>
        <SideDialogContent className="sm:max-w-[480px]">
          {step === "shares" && (
            <SideDialogHeader showBack={false} showClose>
              <SideDialogTitle>Public Offer</SideDialogTitle>
            </SideDialogHeader>
          )}

          {step === "review" && (
            <SideDialogHeader showBack showClose={false} onBack={() => setStep("shares")}>
              {null}
            </SideDialogHeader>
          )}

          <SideDialogBody className="space-y-5">
            {step === "shares" && (
              <div className="space-y-5">
                <div className="relative">
                  <div className="flex items-center gap-3 rounded-lg bg-meristem-grey-75 px-3 py-3 dark:bg-dark-600">
                    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white dark:bg-dark-700">
                      <Image
                        src={offer.logo}
                        alt={offer.symbol}
                        width={36}
                        height={36}
                        className="size-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">
                        {offer.symbol}
                      </p>
                      <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">
                        {offer.companyName}
                      </p>
                    </div>
                    <Lock className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-meristem-grey-500 dark:text-dark-200">
                    Number of shares
                  </p>
                  <div className="relative">
                    <Input
                      value={numberOfShares}
                      onChange={(e) => setNumberOfShares(e.target.value)}
                      placeholder="1234356789"
                      className="h-11 rounded-lg border-meristem-grey-150 bg-white pr-20 text-sm dark:border-dark-500 dark:bg-dark-700 dark:text-white"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-meristem-grey-400 line-through dark:text-dark-300">
                      ~{valuePaid}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={() => setStep("review")}
                  className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
                >
                  Preview
                </Button>
              </div>
            )}

            {step === "review" && (
              <div className="space-y-6">
                <h2 className="text-center text-lg font-medium text-meristem-grey-700 dark:text-white">
                  Review Public Offer
                </h2>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
                    <Image
                      src={offer.logo}
                      alt={offer.symbol}
                      width={48}
                      height={48}
                      className="size-full object-contain"
                    />
                  </div>
                  <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">{offer.symbol}</p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Public Offer</p>
                </div>

                <div className="rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
                  <ReviewRow label="Number of shares applied" value={`${sharesApplied} shares`} />
                  <ReviewRow label="Value of shares/amount paid" value={valuePaid} />
                  <ReviewRow label="Name" value={offer.name} />
                  <ReviewRow label="Customer type" value={offer.customerType} />
                </div>

                <Button
                  onClick={() => setStep("success")}
                  className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
                >
                  Confirm &amp; Apply
                </Button>
              </div>
            )}
          </SideDialogBody>
        </SideDialogContent>
      </SideDialog>

      <Dialog open={open && step === "success"} onOpenChange={(next) => !next && resetAndClose()}>
        <DialogContent className="sm:max-w-[420px]" showCloseButton={false}>
          <div className="flex flex-col items-center px-2 py-4 text-center">
            <div
              className="relative flex size-[70px] items-center justify-center rounded-full"
              style={{ boxShadow: "0 0 60px 20px rgba(22,163,74,0.15)" }}
            >
              <Image src="/svgs/star-green.svg" alt="" width={70} height={69} className="absolute inset-0 size-full" />
              <CheckCircle2 className="relative size-8 text-white" strokeWidth={2.5} />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-meristem-grey-700 dark:text-white">
              Applied Successfully
            </h2>
            <p className="mt-1.5 text-sm text-meristem-grey-400 dark:text-dark-200">
              Your application for {offer.companyName}
              <br />
              Public Offer as been Filled
            </p>

            <div className="mt-6 w-full space-y-2.5">
              <Button
                onClick={() => setStep("shares")}
                className="h-12 w-full rounded-full bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
              >
                Add Units
              </Button>
              <Button
                onClick={resetAndClose}
                variant="outline"
                className="h-12 w-full rounded-full border-meristem-grey-150 text-sm font-medium text-meristem-grey-700 dark:border-dark-500 dark:text-white"
              >
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-meristem-grey-150 py-3 last:border-0 dark:border-dark-500">
      <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{label}</span>
      <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</span>
    </div>
  );
}
