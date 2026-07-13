"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Info, Plus, CheckCircle2, Hourglass } from "lucide-react";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FormStepper } from "@/components/ui/form-stepper";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { beneficiariesData } from "@/data/beneficiaries-mock-data";

type WillVariant = "simple" | "comprehensive";

type SimpleStep = "beneficiaries" | "assets" | "executor" | "review" | "success";
type ComprehensiveStep = "details" | SimpleStep;
type WillStep = ComprehensiveStep;

const SIMPLE_STEPS: SimpleStep[] = ["beneficiaries", "assets", "executor", "review"];
const COMPREHENSIVE_STEPS: ComprehensiveStep[] = ["details", "beneficiaries", "assets", "executor", "review"];

const DOCUMENTS_FILED_OPTIONS = ["Yes", "No"];
const MARRIAGE_TYPE_OPTIONS = ["Statutory", "Customary", "Islamic", "Not Married"];
const RELIGION_OPTIONS = ["Christianity", "Islam", "Traditional", "Other"];
const CUSTOMARY_TRADITIONS_OPTIONS = ["Yes", "No"];

interface AssetItem {
  id: string;
  name: string;
  subtitle: string;
}

const ASSET_GROUPS: { id: string; label: string; items: AssetItem[] }[] = [
  {
    id: "real-estate",
    label: "Real Estate Assets",
    items: [
      { id: "re-1", name: "32 Storey Mansion", subtitle: "22B Adewole Kuku Street, Lekki" },
      { id: "re-2", name: "Bungalow", subtitle: "20A Gerrard Rd., Ikoyi" },
    ],
  },
  {
    id: "cash",
    label: "Cash Assets",
    items: [
      { id: "cash-1", name: "United Bank for Africa", subtitle: "29847482920" },
      { id: "cash-2", name: "Guarantee Trust Bank", subtitle: "48292834843" },
    ],
  },
  {
    id: "pension",
    label: "Pension Assets",
    items: [{ id: "pension-1", name: "Stanbic IBTC Pensions", subtitle: "PEN8859483ABC" }],
  },
];

interface Executor {
  name: string;
  homeAddress: string;
  email: string;
}

interface ComprehensiveDetails {
  documentsFiled: string;
  marriageType: string;
  religion: string;
  customaryTraditions: string;
  traditionDetails: string;
  otherDetails: string;
}

const EMPTY_COMPREHENSIVE_DETAILS: ComprehensiveDetails = {
  documentsFiled: "",
  marriageType: "",
  religion: "",
  customaryTraditions: "",
  traditionDetails: "",
  otherDetails: "",
};

interface WillApplicationFlowProps {
  variant: WillVariant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WillApplicationFlow({ variant, open, onOpenChange }: WillApplicationFlowProps) {
  const router = useRouter();
  const steps = variant === "comprehensive" ? COMPREHENSIVE_STEPS : SIMPLE_STEPS;

  const [step, setStep] = useState<WillStep>(steps[0]);
  const [details, setDetails] = useState<ComprehensiveDetails>(EMPTY_COMPREHENSIVE_DETAILS);
  const [selectedBeneficiaryIds, setSelectedBeneficiaryIds] = useState<string[]>([]);
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const [executors, setExecutors] = useState<Executor[]>([]);
  const [executorDraft, setExecutorDraft] = useState<Executor>({ name: "", homeAddress: "", email: "" });

  const title = variant === "comprehensive" ? "Comprehensive Will" : "Simple Will";
  const formSteps = steps.filter((s) => s !== "review" && s !== "success");
  const currentFormIndex = formSteps.indexOf(step as (typeof formSteps)[number]);

  const resetAndClose = () => {
    onOpenChange(false);
    setStep(steps[0]);
    setDetails(EMPTY_COMPREHENSIVE_DETAILS);
    setSelectedBeneficiaryIds([]);
    setSelectedAssetIds([]);
    setExecutors([]);
    setExecutorDraft({ name: "", homeAddress: "", email: "" });
  };

  const goToStep = (target: WillStep) => setStep(target);

  const handleBack = () => {
    const idx = steps.indexOf(step);
    if (idx <= 0) {
      resetAndClose();
    } else {
      goToStep(steps[idx - 1]);
    }
  };

  const handleNextFromCurrent = () => {
    const idx = steps.indexOf(step);
    if (idx < steps.length - 1) goToStep(steps[idx + 1]);
  };

  const toggleBeneficiary = (id: string) => {
    setSelectedBeneficiaryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAsset = (id: string) => {
    setSelectedAssetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddExecutor = () => {
    if (!executorDraft.name || !executorDraft.homeAddress || !executorDraft.email) return;
    setExecutors((prev) => [...prev, executorDraft]);
    setExecutorDraft({ name: "", homeAddress: "", email: "" });
  };

  const selectedBeneficiaryNames = useMemo(
    () =>
      beneficiariesData
        .filter((b) => selectedBeneficiaryIds.includes(b.id))
        .map((b) => b.name),
    [selectedBeneficiaryIds]
  );

  const selectedAssetGroupLabels = useMemo(() => {
    const groupIds = new Set<string>();
    ASSET_GROUPS.forEach((group) => {
      if (group.items.some((item) => selectedAssetIds.includes(item.id))) {
        groupIds.add(group.label);
      }
    });
    return Array.from(groupIds);
  }, [selectedAssetIds]);

  const executorName = executors[0]?.name ?? "";

  const handleSubmit = () => {
    goToStep("success");
  };

  return (
    <>
      <SideDialog open={open && step !== "success"} onOpenChange={(next) => !next && resetAndClose()}>
        <SideDialogContent className="sm:max-w-[480px]">
          <SideDialogHeader showBack={false} showClose={false}>
            {null}
          </SideDialogHeader>

          <SideDialogBody className="-mt-6 space-y-6 sm:-mt-10">
            <div>
              <button
                type="button"
                onClick={handleBack}
                className="flex size-9 items-center justify-center rounded-full bg-meristem-grey-75 text-meristem-grey-700 transition-colors hover:bg-meristem-grey-100 dark:bg-dark-600 dark:text-white dark:hover:bg-dark-500"
              >
                <ArrowLeft className="size-4" />
              </button>

              <h2 className="mt-4 text-xl font-semibold text-meristem-grey-700 dark:text-white">
                {step === "review" ? `Review Will Details` : title}
              </h2>
              <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
                {step === "review"
                  ? "Provide details of the assets involved."
                  : "Choose the beneficiaries you want to attach to your Will"}
              </p>

              {step !== "review" && (
                <FormStepper totalSteps={formSteps.length} currentStep={currentFormIndex + 1} className="mt-4" />
              )}
            </div>

            {step === "details" && (
              <DetailsStep details={details} setDetails={setDetails} onNext={handleNextFromCurrent} />
            )}

            {step === "beneficiaries" && (
              <BeneficiariesStep
                selectedIds={selectedBeneficiaryIds}
                onToggle={toggleBeneficiary}
                onNext={handleNextFromCurrent}
              />
            )}

            {step === "assets" && (
              <AssetsStep selectedIds={selectedAssetIds} onToggle={toggleAsset} onNext={handleNextFromCurrent} />
            )}

            {step === "executor" && (
              <ExecutorStep
                executors={executors}
                draft={executorDraft}
                setDraft={setExecutorDraft}
                onAddExecutor={handleAddExecutor}
                onNext={handleNextFromCurrent}
              />
            )}

            {step === "review" && (
              <ReviewStep
                beneficiaryNames={selectedBeneficiaryNames}
                assetGroupLabels={selectedAssetGroupLabels}
                executorName={executorName}
                onViewBeneficiaries={() => goToStep("beneficiaries")}
                onViewAssets={() => goToStep("assets")}
                onSubmit={handleSubmit}
              />
            )}
          </SideDialogBody>
        </SideDialogContent>
      </SideDialog>

      <SideDialog open={open && step === "success"} onOpenChange={(next) => !next && resetAndClose()}>
        <SideDialogContent className="sm:max-w-[480px]">
          <SideDialogHeader showBack={false} showClose={false}>
            {null}
          </SideDialogHeader>
          <SideDialogBody className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="relative flex size-[70px] items-center justify-center">
              <Hourglass className="relative size-8 text-meristem-grey-400 dark:text-dark-200" strokeWidth={1.75} />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-meristem-grey-700 dark:text-white">Will Under Review</h2>
            <p className="mt-1.5 text-sm text-meristem-grey-400 dark:text-dark-200">
              Your application is being reviewed. Check your email for full details and cost breakdown
            </p>
            <Button
              onClick={() => {
                resetAndClose();
                router.push("/trustees");
              }}
              className="mt-6 h-12 w-full rounded-full bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
            >
              Go to Dashboard
            </Button>
          </SideDialogBody>
        </SideDialogContent>
      </SideDialog>
    </>
  );
}

function DetailsStep({
  details,
  setDetails,
  onNext,
}: {
  details: ComprehensiveDetails;
  setDetails: (details: ComprehensiveDetails) => void;
  onNext: () => void;
}) {
  const update = (patch: Partial<ComprehensiveDetails>) => setDetails({ ...details, ...patch });
  const isValid =
    details.documentsFiled && details.marriageType && details.religion && details.customaryTraditions && details.traditionDetails;

  return (
    <div className="space-y-5">
      <SelectField
        label="Any Executed or Filed Documents"
        required
        value={details.documentsFiled}
        onChange={(v) => update({ documentsFiled: v })}
        options={DOCUMENTS_FILED_OPTIONS}
      />
      <SelectField
        label="Marriage Type"
        required
        value={details.marriageType}
        onChange={(v) => update({ marriageType: v })}
        options={MARRIAGE_TYPE_OPTIONS}
      />
      <SelectField
        label="Religion"
        required
        placeholder="Select Religion"
        value={details.religion}
        onChange={(v) => update({ religion: v })}
        options={RELIGION_OPTIONS}
      />
      <SelectField
        label="Customary Traditions"
        required
        value={details.customaryTraditions}
        onChange={(v) => update({ customaryTraditions: v })}
        options={CUSTOMARY_TRADITIONS_OPTIONS}
      />
      <TextField
        label="Tradition Details"
        required
        placeholder="Brief Description of Customary Traditions"
        value={details.traditionDetails}
        onChange={(v) => update({ traditionDetails: v })}
      />
      <TextField
        label="Other Details"
        placeholder="Enter additional information"
        value={details.otherDetails}
        onChange={(v) => update({ otherDetails: v })}
      />

      <Button
        type="button"
        disabled={!isValid}
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Continue
      </Button>
    </div>
  );
}

function BeneficiariesStep({
  selectedIds,
  onToggle,
  onNext,
}: {
  selectedIds: string[];
  onToggle: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-semibold text-meristem-grey-700 dark:text-white">Beneficiaries</h3>
        <div className="mt-2 divide-y divide-meristem-grey-150 dark:divide-dark-500">
          {beneficiariesData.map((beneficiary) => (
            <button
              key={beneficiary.id}
              type="button"
              onClick={() => onToggle(beneficiary.id)}
              className="flex w-full items-center justify-between py-3.5 text-left"
            >
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{beneficiary.name}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{beneficiary.relationship}</p>
              </div>
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded border-2",
                  selectedIds.includes(beneficiary.id)
                    ? "border-msbl-green-750 bg-msbl-green-750 dark:border-msbl-green dark:bg-msbl-green"
                    : "border-meristem-grey-300 dark:border-dark-300"
                )}
              >
                {selectedIds.includes(beneficiary.id) && <CheckCircle2 className="size-3.5 text-white" />}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Button
        type="button"
        disabled={selectedIds.length === 0}
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Continue
      </Button>
    </div>
  );
}

function AssetsStep({
  selectedIds,
  onToggle,
  onNext,
}: {
  selectedIds: string[];
  onToggle: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-5">
      <h3 className="text-base font-semibold text-meristem-grey-700 dark:text-white">Assets Details</h3>

      <div className="space-y-4">
        {ASSET_GROUPS.map((group) => (
          <div key={group.id} className="rounded-xl border border-meristem-grey-150 dark:border-dark-500">
            <p className="border-b border-meristem-grey-150 px-4 py-3 text-sm font-medium text-meristem-grey-700 dark:border-dark-500 dark:text-white">
              {group.label}
            </p>
            <div className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggle(item.id)}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                >
                  <div>
                    <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{item.name}</p>
                    <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{item.subtitle}</p>
                  </div>
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded border-2",
                      selectedIds.includes(item.id)
                        ? "border-msbl-green-750 bg-msbl-green-750 dark:border-msbl-green dark:bg-msbl-green"
                        : "border-meristem-grey-300 dark:border-dark-300"
                    )}
                  >
                    {selectedIds.includes(item.id) && <CheckCircle2 className="size-3.5 text-white" />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <button
          type="button"
          className="flex w-full items-center justify-between rounded-xl border border-meristem-grey-150 px-4 py-3.5 text-left dark:border-dark-500"
        >
          <div>
            <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Other Assets</p>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Add any other assets not listed</p>
          </div>
          <ChevronRight className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
        </button>
      </div>

      <Button
        type="button"
        disabled={selectedIds.length === 0}
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Continue
      </Button>
    </div>
  );
}

function ExecutorStep({
  executors,
  draft,
  setDraft,
  onAddExecutor,
  onNext,
}: {
  executors: Executor[];
  draft: Executor;
  setDraft: (executor: Executor) => void;
  onAddExecutor: () => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1.5">
        <h3 className="text-base font-semibold text-meristem-grey-700 dark:text-white">Will Executor</h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="text-meristem-grey-400 dark:text-dark-200">
              <Info className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-[220px] bg-meristem-grey-700 text-white dark:bg-dark-500">
            <p className="text-xs">The person responsible for carrying out the terms of your Will.</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {executors.length > 0 && (
        <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500">
          {executors.map((executor) => (
            <div key={executor.email} className="px-4 py-3">
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{executor.name}</p>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{executor.email}</p>
            </div>
          ))}
        </div>
      )}

      <TextField label="Name" required placeholder="Enter Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
      <TextField
        label="Home Address"
        required
        placeholder="Enter Home Address"
        value={draft.homeAddress}
        onChange={(v) => setDraft({ ...draft, homeAddress: v })}
      />
      <TextField
        label="Email Address"
        required
        placeholder="Enter Email Address"
        value={draft.email}
        onChange={(v) => setDraft({ ...draft, email: v })}
      />

      <Button
        type="button"
        variant="outline"
        onClick={onAddExecutor}
        disabled={!draft.name || !draft.homeAddress || !draft.email}
        className="h-12 w-full gap-2 rounded-lg border-0 bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        <Plus className="size-4" />
        Add Executor
      </Button>

      <Button
        type="button"
        disabled={executors.length === 0}
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Continue
      </Button>
    </div>
  );
}

function ReviewStep({
  beneficiaryNames,
  assetGroupLabels,
  executorName,
  onViewBeneficiaries,
  onViewAssets,
  onSubmit,
}: {
  beneficiaryNames: string[];
  assetGroupLabels: string[];
  executorName: string;
  onViewBeneficiaries: () => void;
  onViewAssets: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
        <ReviewRow
          label="Beneficiaries"
          value={beneficiaryNames.join(", ") || "None selected"}
          onViewAll={onViewBeneficiaries}
        />
        <ReviewRow
          label="Assets Details"
          value={assetGroupLabels.join(", ") || "None selected"}
          onViewAll={onViewAssets}
        />
        <ReviewRow label="Will Executor" value={executorName || "Jonathan Samuel"} />
      </div>

      <Button
        type="button"
        onClick={onSubmit}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Submit Application
      </Button>
    </div>
  );
}

function ReviewRow({
  label,
  value,
  onViewAll,
}: {
  label: string;
  value: string;
  onViewAll?: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-meristem-grey-150 py-3.5 last:border-0 dark:border-dark-500">
      <span className="shrink-0 text-sm text-meristem-grey-400 dark:text-dark-200">{label}</span>
      <div className="text-right">
        <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</p>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="mt-0.5 text-xs font-medium text-msbl-green-750 underline dark:text-msbl-green"
          >
            View all
          </button>
        )}
      </div>
    </div>
  );
}

function SelectField({
  label,
  required,
  placeholder,
  value,
  onChange,
  options,
}: {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
        {label}
        {required && <span className="ml-0.5 text-error">*</span>}
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
          <SelectValue placeholder={placeholder ?? "Select Option"} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function TextField({
  label,
  required,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
        {label}
        {required && <span className="ml-0.5 text-error">*</span>}
      </label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
      />
    </div>
  );
}
