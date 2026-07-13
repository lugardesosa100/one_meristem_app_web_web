"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Lock, Smartphone, CreditCard, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { FormStepper } from "@/components/ui/form-stepper";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useWallet } from "@/hooks/use-wallet";

const PIN_LENGTH = 4;
const SHARE_PRICE = 10.5;
const SECURITY_OPTIONS = ["Meristem Securities"] as const;
const TITLE_OPTIONS = ["Mr", "Mrs", "Miss", "Dr", "Chief"] as const;
const COUNTRY_OPTIONS = ["Nigeria"] as const;
const LGA_OPTIONS = ["Ikeja", "Eti-Osa", "Alimosho", "Lagos Island", "Surulere"] as const;

type Step =
  | "security-details"
  | "personal-details"
  | "preview"
  | "funding-source"
  | "authentication"
  | "success";

type CustomerType = "Individual" | "Corporate";
type FundingSource = "wallet" | "card";

interface PublicOfferFormData {
  security: string;
  customerType: CustomerType;
  numberOfShares: string;
  valueOfShares: string;
  tin: string;
  nextOfKinName: string;
  title: string;
  firstName: string;
  lastName: string;
  otherName: string;
  motherMaidenName: string;
  phoneNumber: string;
  country: string;
  lga: string;
  residentialAddress: string;
}

const INITIAL_FORM_DATA: PublicOfferFormData = {
  security: SECURITY_OPTIONS[0],
  customerType: "Individual",
  numberOfShares: "",
  valueOfShares: "",
  tin: "",
  nextOfKinName: "",
  title: TITLE_OPTIONS[0],
  firstName: "",
  lastName: "",
  otherName: "",
  motherMaidenName: "",
  phoneNumber: "",
  country: COUNTRY_OPTIONS[0],
  lga: "",
  residentialAddress: "",
};

interface PublicOfferFlowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PublicOfferFlow({ open, onOpenChange }: PublicOfferFlowProps) {
  const { bankAccountDetails } = useWallet();
  const settlementAccount = bankAccountDetails?.[0];

  const [step, setStep] = useState<Step>("security-details");
  const [formData, setFormData] = useState<PublicOfferFormData>(INITIAL_FORM_DATA);
  const [pin, setPin] = useState("");

  const update = (patch: Partial<PublicOfferFormData>) =>
    setFormData((prev) => ({ ...prev, ...patch }));

  const handleSharesChange = (value: string) => {
    const shares = parseFloat(value.replace(/,/g, "")) || 0;
    update({
      numberOfShares: value,
      valueOfShares: shares > 0 ? (shares * SHARE_PRICE).toFixed(2) : "",
    });
  };

  const resetAndClose = () => {
    onOpenChange(false);
    setStep("security-details");
    setFormData(INITIAL_FORM_DATA);
    setPin("");
  };

  const handleSelectFundingSource = () => {
    setStep("authentication");
  };

  const handlePinChange = (value: string) => {
    setPin(value);
    if (value.length === PIN_LENGTH) {
      setTimeout(() => setStep("success"), 300);
    }
  };

  const fullName = useMemo(
    () => [formData.firstName, formData.lastName].filter(Boolean).join(" ") || "Oladapo Ebenezer",
    [formData.firstName, formData.lastName]
  );

  const sharesApplied = useMemo(() => {
    const shares = parseFloat(formData.numberOfShares.replace(/,/g, "")) || 64325;
    return shares.toLocaleString("en-NG");
  }, [formData.numberOfShares]);

  const valuePaid = useMemo(() => {
    const value = parseFloat(formData.valueOfShares.replace(/,/g, "")) || 180_000_000;
    return `₦${value.toLocaleString("en-NG")}`;
  }, [formData.valueOfShares]);

  return (
    <>
      <SideDialog open={open && step !== "success"} onOpenChange={(next) => !next && resetAndClose()}>
        <SideDialogContent className="sm:max-w-[480px]">
          {(step === "security-details" || step === "personal-details") && (
            <SideDialogHeader showBack={false} showClose>
              <SideDialogTitle>Public Offer</SideDialogTitle>
              <FormStepper
                totalSteps={2}
                currentStep={step === "security-details" ? 1 : 2}
                className="mt-3"
              />
            </SideDialogHeader>
          )}

          {(step === "preview" || step === "funding-source" || step === "authentication") && (
            <SideDialogHeader
              showBack
              showClose={false}
              onBack={() => {
                if (step === "preview") setStep("personal-details");
                if (step === "funding-source") setStep("preview");
                if (step === "authentication") setStep("funding-source");
              }}
            >
              {null}
            </SideDialogHeader>
          )}

          <SideDialogBody className="space-y-5">
            {step === "security-details" && (
              <SecurityDetailsStep
                formData={formData}
                update={update}
                onSharesChange={handleSharesChange}
                settlementAccountNumber={settlementAccount?.accountNumber ?? "1234356789"}
                settlementBankName={settlementAccount?.bankName ?? "Zenith Bank"}
                settlementAccountName={settlementAccount?.accountName ?? "Adekunle Henry"}
                onNext={() => setStep("personal-details")}
              />
            )}

            {step === "personal-details" && (
              <PersonalDetailsStep
                formData={formData}
                update={update}
                onNext={() => setStep("preview")}
              />
            )}

            {step === "preview" && (
              <PreviewStep
                security={formData.security}
                sharesApplied={sharesApplied}
                valuePaid={valuePaid}
                fullName={fullName}
                customerType={formData.customerType}
                onConfirm={() => setStep("funding-source")}
              />
            )}

            {step === "funding-source" && (
              <FundingSourceStep onSelect={handleSelectFundingSource} />
            )}

            {step === "authentication" && (
              <AuthenticationStep pin={pin} onPinChange={handlePinChange} />
            )}
          </SideDialogBody>
        </SideDialogContent>
      </SideDialog>

      <Dialog open={open && step === "success"} onOpenChange={(next) => !next && resetAndClose()}>
        <DialogContent className="sm:max-w-[420px]" showCloseButton={false}>
          <SuccessStep
            onAddUnits={() => setStep("security-details")}
            onDone={resetAndClose}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 text-xs font-medium text-meristem-grey-500 dark:text-dark-200">{children}</p>
  );
}

function LockedInput({ value }: { value: string }) {
  return (
    <div className="relative">
      <Input
        readOnly
        value={value}
        className="h-11 rounded-lg border-meristem-grey-150 bg-white pr-9 text-sm text-meristem-grey-700 dark:border-dark-500 dark:bg-dark-700 dark:text-white"
      />
      <Lock className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-meristem-grey-400 dark:text-dark-200" />
    </div>
  );
}

function VerifiedLockedInput({ value }: { value: string }) {
  return (
    <div className="relative">
      <Input
        readOnly
        value={value}
        className="h-11 rounded-lg border-meristem-grey-150 bg-white pr-24 text-sm text-meristem-grey-700 dark:border-dark-500 dark:bg-dark-700 dark:text-white"
      />
      <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
        <span className="rounded-full bg-msbl-green-25 px-2 py-0.5 text-[10px] font-medium text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green">
          Verified
        </span>
        <Lock className="size-3.5 text-meristem-grey-400 dark:text-dark-200" />
      </div>
    </div>
  );
}

function EditableInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-11 rounded-lg border-meristem-grey-150 bg-white text-sm dark:border-dark-500 dark:bg-dark-700 dark:text-white"
    />
  );
}

function SecurityDetailsStep({
  formData,
  update,
  onSharesChange,
  settlementAccountNumber,
  settlementBankName,
  settlementAccountName,
  onNext,
}: {
  formData: PublicOfferFormData;
  update: (patch: Partial<PublicOfferFormData>) => void;
  onSharesChange: (value: string) => void;
  settlementAccountNumber: string;
  settlementBankName: string;
  settlementAccountName: string;
  onNext: () => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Security</FieldLabel>
        <Select value={formData.security} onValueChange={(v) => update({ security: v })}>
          <SelectTrigger className="h-11 w-full rounded-lg border-meristem-grey-150 bg-white text-sm dark:border-dark-500 dark:bg-dark-700 dark:text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SECURITY_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <FieldLabel>Customer type</FieldLabel>
        <div className="grid grid-cols-2 gap-3">
          {(["Individual", "Corporate"] as CustomerType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => update({ customerType: type })}
              className={cn(
                "flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium transition-colors",
                formData.customerType === type
                  ? "border-msbl-green-750 text-meristem-grey-700 dark:border-msbl-green dark:text-white"
                  : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200"
              )}
            >
              {type}
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                  formData.customerType === type
                    ? "border-msbl-green-750 dark:border-msbl-green"
                    : "border-meristem-grey-300 dark:border-dark-300"
                )}
              >
                {formData.customerType === type && (
                  <span className="size-2 rounded-full bg-msbl-green-750 dark:bg-msbl-green" />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Number of shares</FieldLabel>
          <EditableInput
            value={formData.numberOfShares}
            onChange={onSharesChange}
            placeholder="1234356789"
          />
        </div>
        <div>
          <FieldLabel>Value of shares/amount</FieldLabel>
          <EditableInput
            value={formData.valueOfShares}
            onChange={(v) => update({ valueOfShares: v })}
            placeholder="₦0.00"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>CSCS A/c number</FieldLabel>
          <LockedInput value="1234356789" />
        </div>
        <div>
          <FieldLabel>CHN</FieldLabel>
          <LockedInput value="1234356789" />
        </div>
      </div>

      <div>
        <FieldLabel>Settlement Bank Account Number</FieldLabel>
        <LockedInput value={settlementAccountNumber} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Settlement Bank Name</FieldLabel>
          <LockedInput value={settlementBankName} />
        </div>
        <div>
          <FieldLabel>&nbsp;</FieldLabel>
          <VerifiedLockedInput value={settlementAccountName} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>TIN</FieldLabel>
          <EditableInput
            value={formData.tin}
            onChange={(v) => update({ tin: v })}
            placeholder="1234356789"
          />
        </div>
        <div>
          <FieldLabel>NIN</FieldLabel>
          <VerifiedLockedInput value="1234356789" />
        </div>
      </div>

      <div>
        <FieldLabel>Next of Kin Name</FieldLabel>
        <EditableInput
          value={formData.nextOfKinName}
          onChange={(v) => update({ nextOfKinName: v })}
          placeholder="Next of Kin Name"
        />
      </div>

      <Button
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Next
      </Button>
    </div>
  );
}

function PersonalDetailsStep({
  formData,
  update,
  onNext,
}: {
  formData: PublicOfferFormData;
  update: (patch: Partial<PublicOfferFormData>) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Title</FieldLabel>
          <Select value={formData.title} onValueChange={(v) => update({ title: v })}>
            <SelectTrigger className="h-11 w-full rounded-lg border-meristem-grey-150 bg-white text-sm dark:border-dark-500 dark:bg-dark-700 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TITLE_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <FieldLabel>First Name</FieldLabel>
          <EditableInput
            value={formData.firstName}
            onChange={(v) => update({ firstName: v })}
            placeholder="First Name"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Last Name</FieldLabel>
          <EditableInput
            value={formData.lastName}
            onChange={(v) => update({ lastName: v })}
            placeholder="Last Name"
          />
        </div>
        <div>
          <FieldLabel>Other Name</FieldLabel>
          <EditableInput
            value={formData.otherName}
            onChange={(v) => update({ otherName: v })}
            placeholder="Other Name"
          />
        </div>
      </div>

      <div>
        <FieldLabel>Mother Maiden Name</FieldLabel>
        <EditableInput
          value={formData.motherMaidenName}
          onChange={(v) => update({ motherMaidenName: v })}
          placeholder="Mother Maiden Name"
        />
      </div>

      <div>
        <FieldLabel>Email address</FieldLabel>
        <LockedInput value="johnchukwu@gmail.com" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Date of birth</FieldLabel>
          <LockedInput value="12/10/1990" />
        </div>
        <div>
          <FieldLabel>Phone Number</FieldLabel>
          <EditableInput
            value={formData.phoneNumber}
            onChange={(v) => update({ phoneNumber: v })}
            placeholder="08023456789"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Country</FieldLabel>
          <Select value={formData.country} onValueChange={(v) => update({ country: v })}>
            <SelectTrigger className="h-11 w-full rounded-lg border-meristem-grey-150 bg-white text-sm dark:border-dark-500 dark:bg-dark-700 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COUNTRY_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <FieldLabel>Local Govt Residence</FieldLabel>
          <Select value={formData.lga} onValueChange={(v) => update({ lga: v })}>
            <SelectTrigger className="h-11 w-full rounded-lg border-meristem-grey-150 bg-white text-sm dark:border-dark-500 dark:bg-dark-700 dark:text-white">
              <SelectValue placeholder="Choose option" />
            </SelectTrigger>
            <SelectContent>
              {LGA_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <FieldLabel>Residential Address</FieldLabel>
        <EditableInput
          value={formData.residentialAddress}
          onChange={(v) => update({ residentialAddress: v })}
          placeholder="Address"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>TIN</FieldLabel>
          <EditableInput
            value={formData.tin}
            onChange={(v) => update({ tin: v })}
            placeholder="1234356789"
          />
        </div>
        <div>
          <FieldLabel>NIN</FieldLabel>
          <VerifiedLockedInput value="1234356789" />
        </div>
      </div>

      <div>
        <FieldLabel>Next of Kin Name</FieldLabel>
        <EditableInput
          value={formData.nextOfKinName}
          onChange={(v) => update({ nextOfKinName: v })}
          placeholder="Next of Kin Name"
        />
      </div>

      <Button
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Next
      </Button>
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-meristem-grey-150 py-3 last:border-0 dark:border-dark-500">
      <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{label}</span>
      <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</span>
    </div>
  );
}

function PreviewStep({
  security,
  sharesApplied,
  valuePaid,
  fullName,
  customerType,
  onConfirm,
}: {
  security: string;
  sharesApplied: string;
  valuePaid: string;
  fullName: string;
  customerType: CustomerType;
  onConfirm: () => void;
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-center text-lg font-medium text-meristem-grey-700 dark:text-white">
        Preview your order
      </h2>

      <div className="flex flex-col items-center gap-2">
        <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
          <Image src="/images/fcmb-bank-logo.jpg" alt="" width={48} height={48} className="size-full object-cover" />
        </div>
        <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">FCMB</p>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{security}</p>
      </div>

      <div className="rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
        <PreviewRow label="Number of shares applied" value={`${sharesApplied} shares`} />
        <PreviewRow label="Value of shares/amount paid" value={valuePaid} />
        <PreviewRow label="Name" value={fullName} />
        <PreviewRow label="Customer type" value={customerType} />
      </div>

      <Button
        onClick={onConfirm}
        className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Confirm &amp; Fund
      </Button>
    </div>
  );
}

function FundingSourceStep({ onSelect }: { onSelect: (source: FundingSource) => void }) {
  const options: { id: FundingSource; icon: React.ReactNode; title: string; subtitle: string }[] = [
    {
      id: "wallet",
      icon: <Smartphone className="size-5" />,
      title: "Fund with Naira Wallet",
      subtitle: "Fund this transaction using funds from your wallet",
    },
    {
      id: "card",
      icon: <CreditCard className="size-5" />,
      title: "Fund with Bank Card",
      subtitle: "Fund transaction using your card",
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Choose funding source</h2>

      <div className="space-y-3">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className="flex w-full items-center gap-3 rounded-xl border border-meristem-grey-150 p-4 text-left transition-colors hover:border-[var(--subsidiary-primary)] dark:border-dark-500"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-meristem-grey-75 text-meristem-grey-600 dark:bg-dark-600 dark:text-dark-100">
              {option.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{option.title}</p>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{option.subtitle}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function AuthenticationStep({
  pin,
  onPinChange,
}: {
  pin: string;
  onPinChange: (value: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Authentication Method</h2>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Enter your security PIN to continue
        </p>
      </div>

      <InputOTP maxLength={PIN_LENGTH} value={pin} onChange={onPinChange}>
        <InputOTPGroup>
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <InputOTPSlot key={i} index={i} className="h-14 w-14 sm:h-16 sm:w-16" />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}

function SuccessStep({
  onAddUnits,
  onDone,
}: {
  onAddUnits: () => void;
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col items-center px-2 py-4 text-center">
      <div
        className="relative flex size-[70px] items-center justify-center rounded-full"
        style={{ boxShadow: "0 0 60px 20px rgba(22,163,74,0.15)" }}
      >
        <Image src="/svgs/star-green.svg" alt="" width={70} height={69} className="absolute inset-0 size-full" />
        <CheckCircle2 className="relative size-8 text-white" strokeWidth={2.5} />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-meristem-grey-700 dark:text-white">Applied Successfully</h2>
      <p className="mt-1.5 text-sm text-meristem-grey-400 dark:text-dark-200">
        Your application for Meristem Securities
        <br />
        Public Offer as been Filled
      </p>

      <div className="mt-6 w-full space-y-2.5">
        <Button
          onClick={onAddUnits}
          className="h-12 w-full rounded-full bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          Add Units
        </Button>
        <Button
          onClick={onDone}
          variant="outline"
          className="h-12 w-full rounded-full border-meristem-grey-150 text-sm font-medium text-meristem-grey-700 dark:border-dark-500 dark:text-white"
        >
          Done
        </Button>
      </div>
    </div>
  );
}
