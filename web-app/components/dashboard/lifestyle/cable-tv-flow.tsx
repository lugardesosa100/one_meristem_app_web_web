"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { AmountInput } from "./amount-input";
import { ConfirmPaymentStep } from "./confirm-payment-step";
import { PinVerificationStep } from "./pin-verification-step";
import { PurchaseSuccessStep } from "./purchase-success-step";
import { FlowBackButton } from "./flow-back-button";
import { digitsOnly, formatNaira, toAmountNumber } from "./lifestyle-utils";
import {
  useBuyDstvGotv,
  useBuyStartimes,
  useDstvGotvProducts,
  useLifestyleVerificationFlow,
  useStartimesProducts,
  useValidateDstvGotv,
  useValidateStartimes,
} from "@/hooks/use-lifestyle";
import { useWallet, WALLET_QUERY_KEY } from "@/hooks/use-wallet";
import type { CableProduct, CableProviderId } from "@/lib/types/lifestyle";

type Step = "form" | "confirm" | "verify" | "success";

const CABLE_TYPES: { id: CableProviderId | "SHOWMAX"; label: string; available: boolean }[] = [
  { id: "DSTV", label: "DSTV", available: true },
  { id: "GOTV", label: "GOTV", available: true },
  { id: "STARTIMES", label: "Startimes", available: true },
  { id: "SHOWMAX", label: "Showmax", available: false },
];

interface CableTvFlowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CableTvFlow({ open, onOpenChange }: CableTvFlowProps) {
  const [step, setStep] = useState<Step>("form");
  const [cableType, setCableType] = useState<CableProviderId | null>(null);
  const [productCode, setProductCode] = useState("");
  const [smartCardNumber, setSmartCardNumber] = useState("");
  const [amountDigits, setAmountDigits] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");

  const queryClient = useQueryClient();
  const { availableBalance } = useWallet();

  const isDstvGotv = cableType === "DSTV" || cableType === "GOTV";
  const { data: dstvGotvResponse, isLoading: isLoadingDstvGotv } = useDstvGotvProducts(
    isDstvGotv ? (cableType as "DSTV" | "GOTV") : null
  );
  const { data: startimesResponse, isLoading: isLoadingStartimes } = useStartimesProducts(cableType === "STARTIMES");

  const products: CableProduct[] = useMemo(() => {
    if (isDstvGotv) return dstvGotvResponse?.data ?? [];
    if (cableType === "STARTIMES") return startimesResponse?.data ?? [];
    return [];
  }, [isDstvGotv, dstvGotvResponse, cableType, startimesResponse]);
  const isLoadingProducts = isDstvGotv ? isLoadingDstvGotv : cableType === "STARTIMES" ? isLoadingStartimes : false;
  const selectedProduct = products.find((p) => p.code === productCode) ?? null;

  const { mutate: validateDstvGotv, isPending: isValidatingDstvGotv } = useValidateDstvGotv();
  const { mutate: validateStartimes, isPending: isValidatingStartimes } = useValidateStartimes();
  const { mutate: buyDstvGotv, isPending: isBuyingDstvGotv } = useBuyDstvGotv();
  const { mutate: buyStartimes, isPending: isBuyingStartimes } = useBuyStartimes();
  const verification = useLifestyleVerificationFlow(() => setStep("success"));

  const isValidating = isValidatingDstvGotv || isValidatingStartimes;
  const isBuying = isBuyingDstvGotv || isBuyingStartimes;

  const cableTypeLabel = CABLE_TYPES.find((c) => c.id === cableType)?.label ?? "";

  const planOptions = useMemo(
    () =>
      products.map((product) => ({
        code: product.code,
        label: `${product.name}${product.availablePricingOptions[0] ? ` — ${formatNaira(product.availablePricingOptions[0].amount)}` : ""}`,
      })),
    [products]
  );

  const reset = () => {
    setStep("form");
    setCableType(null);
    setProductCode("");
    setSmartCardNumber("");
    setAmountDigits("");
    setFormError(null);
    setCustomerName("");
    verification.reset();
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleSelectProduct = (code: string) => {
    setProductCode(code);
    const product = products.find((p) => p.code === code);
    const firstAmount = product?.availablePricingOptions[0]?.amount;
    if (firstAmount) setAmountDigits(String(Math.round(firstAmount)));
  };

  const handleContinue = () => {
    if (!cableType) {
      setFormError("Select a cable type.");
      return;
    }
    if (!selectedProduct) {
      setFormError("Select a cable plan.");
      return;
    }
    if (!smartCardNumber.trim()) {
      setFormError("Enter your smart card number.");
      return;
    }
    if (toAmountNumber(amountDigits) <= 0) {
      setFormError("Enter an amount to continue.");
      return;
    }
    setFormError(null);

    if (isDstvGotv) {
      validateDstvGotv(
        { cardNo: smartCardNumber.trim(), cableTV: cableType as "DSTV" | "GOTV" },
        {
          onSuccess: (response) => {
            if (response.data.status === false) {
              setFormError(response.data.message || "Could not validate this smart card number.");
              return;
            }
            const { firstname, lastname } = response.data.validationResponse;
            setCustomerName([firstname, lastname].filter(Boolean).join(" "));
            setStep("confirm");
          },
        }
      );
    } else {
      validateStartimes(
        { startimesCardCode: smartCardNumber.trim() },
        {
          onSuccess: (response) => {
            if (response.data.status === false) {
              setFormError(response.data.message || "Could not validate this smart card number.");
              return;
            }
            setCustomerName(response.data.customerName);
            setStep("confirm");
          },
        }
      );
    }
  };

  const handleBuy = () => {
    if (!cableType || !selectedProduct) return;
    const amount = toAmountNumber(amountDigits);

    if (isDstvGotv) {
      buyDstvGotv(
        {
          serviceId: cableType as "DSTV" | "GOTV",
          cardNo: smartCardNumber.trim(),
          customerName,
          productCodes: selectedProduct.code,
          amount,
          invoicePeriod: selectedProduct.availablePricingOptions[0]?.invoicePeriod ?? 1,
          renew: true,
        },
        { onSuccess: (response) => setStep(verification.begin(response.data)) }
      );
    } else {
      buyStartimes(
        { smartCardCode: smartCardNumber.trim(), amount },
        { onSuccess: (response) => setStep(verification.begin(response.data)) }
      );
    }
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
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Cable TV</h2>

              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Select Cable type</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {CABLE_TYPES.map((type) =>
                    type.available ? (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => {
                          setCableType(type.id as CableProviderId);
                          setProductCode("");
                          setAmountDigits("");
                        }}
                        className={`h-11 rounded-lg border text-sm font-medium transition-colors ${
                          cableType === type.id
                            ? "border-[#003DA5] bg-[#003DA5]/5 text-[#003DA5] dark:border-[#5091cd] dark:bg-[#003DA5]/10 dark:text-[#5091cd]"
                            : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200"
                        }`}
                      >
                        {type.label}
                      </button>
                    ) : (
                      <Tooltip key={type.id}>
                        <TooltipTrigger asChild>
                          <div className="flex h-11 cursor-not-allowed items-center justify-center rounded-lg border border-meristem-grey-150 text-sm font-medium text-meristem-grey-300 opacity-60 dark:border-dark-500 dark:text-dark-400">
                            {type.label}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top">Coming Soon</TooltipContent>
                      </Tooltip>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Cable Plan</label>
                <Select
                  value={productCode}
                  onValueChange={handleSelectProduct}
                  disabled={!cableType || isLoadingProducts}
                >
                  <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                    <SelectValue
                      placeholder={
                        !cableType ? "Select a cable type first" : isLoadingProducts ? "Loading..." : "Select Plan"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {planOptions.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="smartcard-number" className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Smart Card Number
                </label>
                <Input
                  id="smartcard-number"
                  value={smartCardNumber}
                  onChange={(e) => setSmartCardNumber(digitsOnly(e.target.value))}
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

          {step === "confirm" && selectedProduct && (
            <>
              <FlowBackButton onClick={() => setStep("form")} />
              <ConfirmPaymentStep
                title="Confirm payment"
                amountLabel="Amount"
                amount={formatNaira(amountDigits)}
                rows={[
                  { label: "Cable Plan", value: `${cableTypeLabel} ${selectedProduct.name}` },
                  { label: "Smart Card Number", value: smartCardNumber },
                  { label: "Transaction Fee", value: formatNaira(0) },
                  { label: "Payment Method", value: "Fund with Naira wallet" },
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

          {step === "success" && selectedProduct && (
            <PurchaseSuccessStep
              title="Cable Payment Successful!"
              subtitle="Your cable Payment is successful"
              rows={[
                { label: "Amount", value: formatNaira(amountDigits) },
                { label: "Cable Plan", value: `${cableTypeLabel} ${selectedProduct.name}` },
                { label: "Smart Card Number", value: smartCardNumber },
                { label: "Transaction Fee", value: formatNaira(0) },
              ]}
              onDone={handleDone}
            />
          )}
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
