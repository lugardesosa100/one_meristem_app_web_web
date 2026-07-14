"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { AmountInput } from "./amount-input";
import { NetworkSelectGrid, NETWORK_OPTIONS } from "./network-select-grid";
import { ConfirmPaymentStep } from "./confirm-payment-step";
import { PinVerificationStep } from "./pin-verification-step";
import { PurchaseSuccessStep } from "./purchase-success-step";
import { FlowBackButton } from "./flow-back-button";
import { digitsOnly, formatNaira, toAmountNumber } from "./lifestyle-utils";
import { useBuyAirtime, useLifestyleVerificationFlow } from "@/hooks/use-lifestyle";
import { useWallet, WALLET_QUERY_KEY } from "@/hooks/use-wallet";
import type { AirtimeNetwork } from "@/lib/types/lifestyle";

type Step = "form" | "preview" | "verify" | "success";

interface AirtimeTopupFlowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AirtimeTopupFlow({ open, onOpenChange }: AirtimeTopupFlowProps) {
  const [step, setStep] = useState<Step>("form");
  const [amountDigits, setAmountDigits] = useState("");
  const [network, setNetwork] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { availableBalance } = useWallet();
  const { mutate: buyAirtime, isPending: isBuying } = useBuyAirtime();
  const verification = useLifestyleVerificationFlow(() => setStep("success"));

  const networkLabel = NETWORK_OPTIONS.find((n) => n.id === network)?.label ?? "";

  const reset = () => {
    setStep("form");
    setAmountDigits("");
    setNetwork(null);
    setPhoneNumber("");
    setFormError(null);
    verification.reset();
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleContinue = () => {
    const amount = toAmountNumber(amountDigits);
    if (amount <= 0) {
      setFormError("Enter an amount to continue.");
      return;
    }
    if (!network) {
      setFormError("Select a network provider.");
      return;
    }
    if (phoneNumber.length !== 11) {
      setFormError("Enter a valid 11-digit phone number.");
      return;
    }
    setFormError(null);
    setStep("preview");
  };

  const handleBuy = () => {
    buyAirtime(
      { amount: toAmountNumber(amountDigits), network: network as AirtimeNetwork, phoneNumber },
      { onSuccess: (response) => setStep(verification.begin(response.data)) }
    );
  };

  const handleDone = () => {
    queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEY });
    handleClose();
  };

  return (
    <SideDialog open={open} onOpenChange={(next) => (!next ? handleClose() : onOpenChange(next))}>
      <SideDialogContent>
        <SideDialogHeader showBack={false} showClose={step !== "success"} onClose={handleClose}>
          <></>
        </SideDialogHeader>
        <SideDialogBody>
          {step === "form" && (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Airtime</h2>

              <AmountInput
                valueDigits={amountDigits}
                onChangeDigits={setAmountDigits}
                balanceLabel={`Wallet Balance: ${formatNaira(Math.round(availableBalance || 0))}`}
              />

              <NetworkSelectGrid value={network} onChange={setNetwork} />

              <div className="space-y-1.5">
                <label htmlFor="airtime-phone" className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Phone Number
                </label>
                <Input
                  id="airtime-phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(digitsOnly(e.target.value).slice(0, 11))}
                  placeholder="0701234567"
                  inputMode="numeric"
                  className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                />
              </div>

              {formError && <p className="text-sm text-error">{formError}</p>}

              <Button
                type="button"
                onClick={handleContinue}
                className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
              >
                Continue
              </Button>
            </div>
          )}

          {step === "preview" && (
            <>
              <FlowBackButton onClick={() => setStep("form")} />
              <ConfirmPaymentStep
                title="Preview top-up"
                amountLabel="Airtime Amount"
                amount={formatNaira(amountDigits)}
                rows={[
                  { label: "Mobile Number", value: phoneNumber },
                  { label: "Network Provider", value: networkLabel },
                ]}
                onConfirm={handleBuy}
                isSubmitting={isBuying}
              />
            </>
          )}

          {step === "verify" &&
            (verification.transactionId === null ? (
              <div className="flex justify-center py-8">
                <Spinner className="size-6" />
              </div>
            ) : (
              <PinVerificationStep
                pin={verification.pin}
                onPinChange={verification.setPin}
                onSubmit={verification.submitPin}
                error={verification.error}
                isInitiating={verification.isInitiating}
                isVerifying={verification.isVerifying}
              />
            ))}

          {step === "success" && (
            <PurchaseSuccessStep
              title="Recharged Successful!"
              subtitle="Your airtime top-up is successful"
              rows={[
                { label: "Recharge Amount", value: formatNaira(amountDigits) },
                { label: "Mobile Number", value: phoneNumber },
                { label: "Transaction ID", value: `#${verification.transactionId}` },
                { label: "Network Provider", value: networkLabel },
              ]}
              onDone={handleDone}
            />
          )}
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
