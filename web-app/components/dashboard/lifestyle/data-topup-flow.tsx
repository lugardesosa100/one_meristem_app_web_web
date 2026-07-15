"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { FormTabs } from "@/components/ui/form-tabs";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { NetworkSelectGrid, NETWORK_OPTIONS } from "./network-select-grid";
import { ConfirmPaymentStep } from "./confirm-payment-step";
import { PinVerificationStep } from "./pin-verification-step";
import { PurchaseSuccessStep } from "./purchase-success-step";
import { FlowBackButton } from "./flow-back-button";
import { digitsOnly, formatNaira } from "./lifestyle-utils";
import { useBuyData, useDataPlans, useLifestyleVerificationFlow } from "@/hooks/use-lifestyle";
import { WALLET_QUERY_KEY } from "@/hooks/use-wallet";
import type { DataNetwork, DataPlan } from "@/lib/types/lifestyle";

type Step = "form" | "confirm" | "verify" | "success";

const DATA_PLAN_TABS = ["Daily", "Weekly", "Monthly", "Other"] as const;

const NETWORK_TO_DATA_NETWORK: Record<string, DataNetwork> = {
  MTN: "MTN_DATA",
  AIRTEL: "AIRTEL_DATA",
  GLO: "GLO_DATA",
  T2: "T2_DATA",
};

interface DataTopupFlowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DataTopupFlow({ open, onOpenChange }: DataTopupFlowProps) {
  const [step, setStep] = useState<Step>("form");
  const [network, setNetwork] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [planTab, setPlanTab] = useState<string>(DATA_PLAN_TABS[0]);
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const dataNetwork = network ? NETWORK_TO_DATA_NETWORK[network] : null;
  const { data: dataPlansResponse, isLoading: isLoadingPlans } = useDataPlans(dataNetwork);
  const { mutate: buyData, isPending: isBuying } = useBuyData();
  const verification = useLifestyleVerificationFlow(() => setStep("success"));

  const networkLabel = NETWORK_OPTIONS.find((n) => n.id === network)?.label ?? "";

  const planGroup = dataPlansResponse?.data?.[0];
  const plansForTab = useMemo((): DataPlan[] => {
    if (!planGroup) return [];
    switch (planTab) {
      case "Weekly":
        return planGroup.weeklyPlans ?? [];
      case "Monthly":
        return planGroup.monthlyPlans ?? [];
      case "Other":
        return planGroup.otherPlans ?? [];
      default:
        return planGroup.dailyPlans ?? [];
    }
  }, [planGroup, planTab]);

  const reset = () => {
    setStep("form");
    setNetwork(null);
    setPhoneNumber("");
    setPlanTab(DATA_PLAN_TABS[0]);
    setSelectedPlan(null);
    setFormError(null);
    verification.reset();
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleSelectPlan = (plan: DataPlan) => {
    if (phoneNumber.length !== 11) {
      setFormError("Enter a valid 11-digit phone number.");
      return;
    }
    if (!network) {
      setFormError("Select a network provider.");
      return;
    }
    setFormError(null);
    setSelectedPlan(plan);
    setStep("confirm");
  };

  const handleBuy = () => {
    if (!selectedPlan || !dataNetwork) return;
    buyData(
      { productId: selectedPlan.productId, amount: selectedPlan.amount, recipient: phoneNumber, network: dataNetwork },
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
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Data</h2>

              <div className="space-y-1.5">
                <label htmlFor="data-phone" className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Phone Number
                </label>
                <Input
                  id="data-phone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(digitsOnly(e.target.value).slice(0, 11))}
                  placeholder="0701234567"
                  inputMode="numeric"
                  className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                />
              </div>

              <NetworkSelectGrid value={network} onChange={setNetwork} />

              <div className="space-y-2">
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Select data plan</p>
                <FormTabs tabs={[...DATA_PLAN_TABS]} activeTab={planTab} onTabChange={setPlanTab} />

                {formError && <p className="text-sm text-error">{formError}</p>}

                <div className="max-h-80 divide-y divide-meristem-grey-150 overflow-y-auto rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500">
                  {isLoadingPlans ? (
                    <div className="flex justify-center py-6">
                      <Spinner className="size-5" />
                    </div>
                  ) : !network ? (
                    <p className="px-4 py-6 text-center text-sm text-meristem-grey-400 dark:text-dark-200">
                      Select a network to see available plans.
                    </p>
                  ) : plansForTab.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-meristem-grey-400 dark:text-dark-200">
                      No plans available for this category.
                    </p>
                  ) : (
                    plansForTab.map((plan) => (
                      <button
                        key={plan.productId}
                        type="button"
                        onClick={() => handleSelectPlan(plan)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-600"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">
                            {plan.description}
                          </p>
                          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Valid {plan.validity}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                            {formatNaira(plan.amount)}
                          </span>
                          <ChevronRight className="size-4 text-meristem-grey-400 dark:text-dark-200" />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {step === "confirm" && selectedPlan && (
            <>
              <FlowBackButton onClick={() => setStep("form")} />
              <ConfirmPaymentStep
                title="Confirm data plan"
                amountLabel="Amount"
                amount={formatNaira(selectedPlan.amount)}
                rows={[
                  { label: "Product", value: selectedPlan.description },
                  { label: "Phone Number", value: phoneNumber },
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

          {step === "success" && selectedPlan && (
            <PurchaseSuccessStep
              title="Data Purchase Successful!"
              subtitle="Your data recharge is successful"
              rows={[
                { label: "Product", value: selectedPlan.description },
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
