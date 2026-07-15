"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { AmountInput } from "./amount-input";
import { ConfirmPaymentStep } from "./confirm-payment-step";
import { PinVerificationStep } from "./pin-verification-step";
import { PurchaseSuccessStep } from "./purchase-success-step";
import { FlowBackButton } from "./flow-back-button";
import { digitsOnly, formatNaira, toAmountNumber } from "./lifestyle-utils";
import {
  useBuyElectricity,
  useElectricityProviders,
  useLifestyleVerificationFlow,
  useValidateElectricity,
} from "@/hooks/use-lifestyle";
import { useWallet, WALLET_QUERY_KEY } from "@/hooks/use-wallet";

type Step = "form" | "confirm" | "verify" | "success";
type MeterType = "Prepaid" | "Postpaid";

interface ElectricityBillFlowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ElectricityBillFlow({ open, onOpenChange }: ElectricityBillFlowProps) {
  const [step, setStep] = useState<Step>("form");
  const [providerId, setProviderId] = useState<string>("");
  const [meterType, setMeterType] = useState<MeterType>("Prepaid");
  const [meterNumber, setMeterNumber] = useState("");
  const [amountDigits, setAmountDigits] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const queryClient = useQueryClient();
  const { availableBalance } = useWallet();
  const { data: providersResponse, isLoading: isLoadingProviders } = useElectricityProviders();
  const { mutate: validateElectricity, isPending: isValidating } = useValidateElectricity();
  const { mutate: buyElectricity, isPending: isBuying } = useBuyElectricity();
  const verification = useLifestyleVerificationFlow(() => setStep("success"));

  const providers = providersResponse?.data ?? [];
  const providerLabel = providers.find((p) => p.serviceId === providerId)?.service ?? "";

  const reset = () => {
    setStep("form");
    setProviderId("");
    setMeterType("Prepaid");
    setMeterNumber("");
    setAmountDigits("");
    setFormError(null);
    setCustomerName("");
    setCustomerAddress("");
    verification.reset();
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleContinue = () => {
    if (!providerId) {
      setFormError("Select a service provider.");
      return;
    }
    if (!meterNumber.trim()) {
      setFormError("Enter your meter number.");
      return;
    }
    if (toAmountNumber(amountDigits) <= 0) {
      setFormError("Enter an amount to continue.");
      return;
    }
    setFormError(null);

    validateElectricity(
      { customerAccountId: meterNumber.trim(), serviceId: providerId },
      {
        onSuccess: (response) => {
          if (response.data.status === false) {
            setFormError(response.data.message || "Could not validate this meter number.");
            return;
          }
          setCustomerName(response.data.name);
          setCustomerAddress(response.data.address);
          setStep("confirm");
        },
      }
    );
  };

  const handleBuy = () => {
    buyElectricity(
      {
        customerAccountId: meterNumber.trim(),
        serviceId: providerId,
        amount: toAmountNumber(amountDigits),
        customerName,
        customerAddress,
      },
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
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Electricity</h2>

              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Service Provider</label>
                <Select value={providerId} onValueChange={setProviderId} disabled={isLoadingProviders}>
                  <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                    <SelectValue placeholder={isLoadingProviders ? "Loading..." : "Select Service Provider"} />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.serviceId} value={provider.serviceId}>
                        {provider.service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Choose Package</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["Prepaid", "Postpaid"] as MeterType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMeterType(type)}
                      className={`h-11 rounded-lg border text-sm font-medium transition-colors ${
                        meterType === type
                          ? "border-[#003DA5] bg-[#003DA5]/5 text-[#003DA5] dark:border-[#5091cd] dark:bg-[#003DA5]/10 dark:text-[#5091cd]"
                          : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="meter-number" className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Meter Number
                </label>
                <Input
                  id="meter-number"
                  value={meterNumber}
                  onChange={(e) => setMeterNumber(digitsOnly(e.target.value))}
                  placeholder="1234567890"
                  inputMode="numeric"
                  className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                />
              </div>

              <AmountInput
                valueDigits={amountDigits}
                onChangeDigits={setAmountDigits}
                balanceLabel={`Wallet Balance: ${formatNaira(Math.round(availableBalance || 0))}`}
              />

              {formError && <p className="text-sm text-error">{formError}</p>}

              <Button
                type="button"
                onClick={handleContinue}
                disabled={isValidating}
                className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
              >
                {isValidating ? (
                  <>
                    <Spinner className="size-4" />
                    Validating...
                  </>
                ) : (
                  "Continue"
                )}
              </Button>
            </div>
          )}

          {step === "confirm" && (
            <>
              <FlowBackButton onClick={() => setStep("form")} />
              <ConfirmPaymentStep
                title="Confirm payment"
                amountLabel="Amount"
                amount={formatNaira(amountDigits)}
                rows={[
                  { label: "Meter Number", value: meterNumber },
                  { label: "Account Name", value: customerName },
                  { label: "Biller", value: providerLabel },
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
              title="Bills Payment Successful!"
              subtitle="Your Bills Payment is successful"
              rows={[
                { label: "Amount", value: formatNaira(amountDigits) },
                { label: "Biller", value: providerLabel },
                { label: "Meter Number", value: meterNumber },
                { label: "Account Name", value: customerName },
              ]}
              onDone={handleDone}
            />
          )}
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
