"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Info, Plus, Hourglass, Trash2, Upload } from "lucide-react";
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
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Spinner } from "@/components/ui/spinner";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { accountTypes, brokerageHouses } from "@/components/dashboard/trustees/asset-form-data";
import { useBanks, useResolveAccount } from "@/hooks/use-wallet";
import { resolveAccountDisplayName } from "@/lib/types/wallet";
import { useUser } from "@/hooks/use-user";
import { useGetSignedUrl } from "@/hooks/use-document";
import {
  usePfaList,
  useBeneficiaries,
  useAddBeneficiary,
  useDeleteBeneficiary,
  useWillBankDetails,
  useAddWillBankDetail,
  useDeleteWillBankDetail,
  useWillExecutors,
  useAddWillExecutor,
  useDeleteWillExecutor,
  useWillShares,
  useAddWillShare,
  useDeleteWillShare,
  useInitiateWill,
  useSavePersonalInfo,
  useSaveAssetDetails,
  useSaveBeneficiariesStage,
  useCheckoutWill,
} from "@/hooks/use-will";
import type {
  Beneficiary,
  AddBeneficiaryPayload,
  WillBankDetail,
  AddBankDetailPayload,
  WillExecutor,
  AddExecutorPayload,
  WillShare,
  AddSharePayload,
  SavePersonalInfoPayload,
} from "@/lib/types/will";

type WillVariant = "simple" | "comprehensive";

type SimpleStep = "personal-info" | "assets" | "beneficiaries" | "review" | "success";
type ComprehensiveStep = "details" | "beneficiaries" | "assets" | "executor" | "review" | "success";
type WillStep = SimpleStep | ComprehensiveStep;

const SIMPLE_STEPS: SimpleStep[] = ["personal-info", "assets", "beneficiaries", "review"];
const COMPREHENSIVE_STEPS: ComprehensiveStep[] = ["details", "beneficiaries", "assets", "executor", "review"];

const DOCUMENTS_FILED_OPTIONS = ["Yes", "No"];
const MARRIAGE_TYPE_OPTIONS = ["Statutory", "Customary", "Islamic", "Not Married"];
const RELIGION_OPTIONS = ["Christianity", "Islam", "Traditional", "Other"];
const CUSTOMARY_TRADITIONS_OPTIONS = ["Yes", "No"];
const BENEFICIARY_RELATIONSHIP_OPTIONS = ["Spouse", "Child", "Parent", "Sibling", "Guardian", "Friend", "Other"];
const TITLE_OPTIONS = ["Mr", "Mrs", "Miss", "Dr", "Chief", "Other"];
const MARITAL_STATUS_OPTIONS = ["Single", "Married", "Divorced", "Widowed"];
const MEANS_OF_IDENTIFICATION_OPTIONS = [
  "Drivers Licence",
  "International Passport",
  "National ID Card",
  "Voters Card",
];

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

const EMPTY_BENEFICIARY_DRAFT: AddBeneficiaryPayload = {
  fullName: "",
  address: "",
  phone: "",
  email: "",
  relationship: "",
  valuesPercentage: "",
  gift: "",
};

const EMPTY_BANK_DETAIL_DRAFT = {
  bankCode: "",
  accountNumber: "",
  branch: "",
  accountType: "",
};

const EMPTY_SHARE_DRAFT: AddSharePayload = {
  shareholderName: "",
  shareName: "",
  cscsNumber: "",
  brokerageHouse: "",
};

const EMPTY_EXECUTOR_DRAFT = { executorName: "", phoneNumber: "", email: "" };

function toBankDetailPayload(bank: WillBankDetail): AddBankDetailPayload {
  return {
    bankName: bank.bankName,
    accountNumber: bank.accountNumber,
    branch: bank.branch,
    accountType: bank.accountType,
    accountName: bank.accountName,
  };
}

function toSharePayload(share: WillShare): AddSharePayload {
  return {
    shareholderName: share.shareholderName,
    shareName: share.shareName,
    cscsNumber: share.cscsNumber,
    brokerageHouse: share.brokerageHouse,
  };
}

function toExecutorPayload(executor: WillExecutor, index: number): AddExecutorPayload {
  return {
    executorName: executor.executorName,
    phoneNumber: executor.phoneNumber,
    email: executor.email,
    executorOrder: executor.executorOrder ?? index + 1,
  };
}

function toBeneficiaryPayload(beneficiary: Beneficiary): AddBeneficiaryPayload {
  return {
    fullName: beneficiary.fullName,
    address: beneficiary.address,
    phone: beneficiary.phone,
    email: beneficiary.email,
    relationship: beneficiary.relationship,
    valuesPercentage: beneficiary.valuesPercentage ?? "",
    gift: beneficiary.gift ?? "",
  };
}

interface WillApplicationFlowProps {
  variant: WillVariant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WillApplicationFlow({ variant, open, onOpenChange }: WillApplicationFlowProps) {
  const router = useRouter();
  const steps: WillStep[] = variant === "comprehensive" ? COMPREHENSIVE_STEPS : SIMPLE_STEPS;
  const isSimple = variant === "simple";

  const [step, setStep] = useState<WillStep>(steps[0]);
  const [details, setDetails] = useState<ComprehensiveDetails>(EMPTY_COMPREHENSIVE_DETAILS);

  // The uuid returned by POST /will/initiate scopes every subsequent staged call
  // (personal-info, asset-details, beneficiaries, checkout) for the Simple Will application.
  const [uuid, setUuid] = useState<string | null>(null);
  const { mutate: initiateWill } = useInitiateWill();

  useEffect(() => {
    if (open && isSimple && !uuid) {
      initiateWill(undefined, {
        onSuccess: (response) => setUuid(response.data.uuid),
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isSimple]);

  // Beneficiaries/bank details/shares/executors live on the customer profile APIs and are
  // shared across both will variants; queried here too so the review step can summarize
  // them without re-fetching (react-query dedupes the cache hit).
  const { data: beneficiariesResponse } = useBeneficiaries();
  const { data: bankDetailsResponse } = useWillBankDetails();
  const { data: sharesResponse } = useWillShares();
  const { data: executorsResponse } = useWillExecutors();
  const profileBeneficiaries = useMemo(() => beneficiariesResponse?.data ?? [], [beneficiariesResponse]);
  const profileBankDetails = useMemo(() => bankDetailsResponse?.data ?? [], [bankDetailsResponse]);
  const profileShares = useMemo(() => sharesResponse?.data ?? [], [sharesResponse]);
  const profileExecutors = useMemo(() => executorsResponse?.data ?? [], [executorsResponse]);

  const title = variant === "comprehensive" ? "Comprehensive Will" : "Simple Will";
  const formSteps = steps.filter((s) => s !== "review" && s !== "success");
  const currentFormIndex = formSteps.indexOf(step as (typeof formSteps)[number]);

  const headerTitle = step === "review" ? (isSimple ? "Confirmation & Checkout" : "Review Will Details") : title;
  const headerSubtitle = (() => {
    if (step === "review") {
      return isSimple
        ? "Confirm your details and complete your Will application."
        : "Provide details of the assets involved.";
    }
    if (isSimple) {
      switch (step) {
        case "personal-info":
          return "Enter your personal information to get started";
        case "assets":
          return "Enter your Pension, Bank and Share details";
        case "beneficiaries":
          return "Add your Will Executor(s) and Beneficiary details";
        default:
          return "";
      }
    }
    switch (step) {
      case "details":
        return "Provide a few extra details for your Will";
      case "beneficiaries":
        return "Manage the beneficiaries for your Will";
      case "assets":
        return "Manage the assets for your Will";
      case "executor":
        return "Manage the executor(s) for your Will";
      default:
        return "";
    }
  })();

  const resetAndClose = () => {
    onOpenChange(false);
    setStep(steps[0]);
    setDetails(EMPTY_COMPREHENSIVE_DETAILS);
    setUuid(null);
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

  const reviewBeneficiaryNames = profileBeneficiaries.map((b) => b.fullName);

  const reviewAssetLabels = [
    profileBankDetails.length > 0 ? `${profileBankDetails.length} Bank Account(s)` : null,
    profileShares.length > 0 ? `${profileShares.length} Share Holding(s)` : null,
  ].filter((v): v is string => !!v);

  const reviewExecutorName = profileExecutors.map((e) => e.executorName).join(", ");

  const handleComprehensiveSubmit = () => {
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
                {headerTitle}
              </h2>
              <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">{headerSubtitle}</p>

              {step !== "review" && (
                <FormStepper totalSteps={formSteps.length} currentStep={currentFormIndex + 1} className="mt-4" />
              )}
            </div>

            {step === "details" && (
              <DetailsStep details={details} setDetails={setDetails} onNext={handleNextFromCurrent} />
            )}

            {step === "personal-info" &&
              isSimple &&
              (uuid ? (
                <PersonalInfoStep uuid={uuid} onNext={handleNextFromCurrent} />
              ) : (
                <div className="flex justify-center py-10">
                  <Spinner className="size-6" />
                </div>
              ))}

            {step === "beneficiaries" && isSimple && uuid && (
              <SimpleBeneficiariesAndExecutorsStep uuid={uuid} onNext={handleNextFromCurrent} />
            )}
            {step === "beneficiaries" && !isSimple && (
              <ComprehensiveBeneficiariesStep onNext={handleNextFromCurrent} />
            )}

            {step === "assets" && isSimple && uuid && (
              <SimpleAssetsStep uuid={uuid} onNext={handleNextFromCurrent} />
            )}
            {step === "assets" && !isSimple && <ComprehensiveAssetsStep onNext={handleNextFromCurrent} />}

            {step === "executor" && !isSimple && <ComprehensiveExecutorStep onNext={handleNextFromCurrent} />}

            {step === "review" && isSimple && uuid && (
              <SimpleCheckoutStep
                uuid={uuid}
                beneficiaryNames={reviewBeneficiaryNames}
                assetLabels={reviewAssetLabels}
                executorNames={reviewExecutorName}
                onViewBeneficiaries={() => goToStep("beneficiaries")}
                onViewAssets={() => goToStep("assets")}
                onSubmitted={() => goToStep("success")}
              />
            )}
            {step === "review" && !isSimple && (
              <ReviewStep
                beneficiaryNames={reviewBeneficiaryNames}
                assetGroupLabels={reviewAssetLabels}
                executorName={reviewExecutorName}
                onViewBeneficiaries={() => goToStep("beneficiaries")}
                onViewAssets={() => goToStep("assets")}
                onSubmit={handleComprehensiveSubmit}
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

function generateIdCardFileName(originalName: string): string {
  const ext = originalName.includes(".") ? originalName.split(".").pop() : "jpg";
  return `will-id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
}

function PersonalInfoStep({ uuid, onNext }: { uuid: string; onNext: () => void }) {
  const { user } = useUser();
  const { mutate: savePersonalInfo, isPending: isSaving } = useSavePersonalInfo();
  const { mutateAsync: getSignedUrl } = useGetSignedUrl();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");

  const [form, setForm] = useState<SavePersonalInfoPayload>({
    title: "",
    surname: user?.lastName ?? "",
    firstName: user?.firstName ?? "",
    otherName: "",
    address: "",
    phoneNumber: user?.phoneNumber ?? "",
    email: user?.email ?? "",
    maritalStatus: "",
    typeOfMarriage: "",
    meansOfIdentification: "",
    imageKey: "",
    imageType: "ID_DETAILS",
    contentType: "",
  });

  const update = (patch: Partial<SavePersonalInfoPayload>) => setForm((prev) => ({ ...prev, ...patch }));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const signedUrlResponse = await getSignedUrl({
        method: "PUT",
        fileName: generateIdCardFileName(file.name),
        type: file.type === "application/pdf" ? "DOCUMENT" : "IMAGE",
        contentType: file.type,
      });
      const { signedUrl, fileKey, imageKey } = signedUrlResponse.data;
      const finalKey = fileKey || imageKey;

      if (!signedUrl || !finalKey) {
        toast.error("Could not prepare the upload. Please try again.");
        return;
      }

      await fetch(signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      update({ imageKey: finalKey, imageType: "ID_DETAILS", contentType: file.type });
      setSelectedFileName(file.name);
    } catch {
      toast.error("Failed to upload ID card image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const isValid = !!(
    form.title &&
    form.surname &&
    form.firstName &&
    form.address &&
    form.phoneNumber &&
    form.email &&
    form.maritalStatus &&
    form.typeOfMarriage &&
    form.meansOfIdentification &&
    form.imageKey
  );

  const handleContinue = () => {
    if (!isValid) return;
    savePersonalInfo({ uuid, payload: form }, { onSuccess: onNext });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Title" required value={form.title} onChange={(v) => update({ title: v })} options={TITLE_OPTIONS} />
        <TextField
          label="Surname"
          required
          placeholder="Enter Surname"
          value={form.surname}
          onChange={(v) => update({ surname: v })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="First Name"
          required
          placeholder="Enter First Name"
          value={form.firstName}
          onChange={(v) => update({ firstName: v })}
        />
        <TextField
          label="Other Name"
          placeholder="Enter Other Name"
          value={form.otherName ?? ""}
          onChange={(v) => update({ otherName: v })}
        />
      </div>
      <TextField
        label="Address"
        required
        placeholder="Enter Home Address"
        value={form.address}
        onChange={(v) => update({ address: v })}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Phone Number"
          required
          placeholder="Enter Phone Number"
          value={form.phoneNumber}
          onChange={(v) => update({ phoneNumber: v })}
        />
        <TextField
          label="Email Address"
          required
          placeholder="Enter Email Address"
          value={form.email}
          onChange={(v) => update({ email: v })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SelectField
          label="Marital Status"
          required
          value={form.maritalStatus}
          onChange={(v) => update({ maritalStatus: v })}
          options={MARITAL_STATUS_OPTIONS}
        />
        <SelectField
          label="Type of Marriage"
          required
          value={form.typeOfMarriage}
          onChange={(v) => update({ typeOfMarriage: v })}
          options={MARRIAGE_TYPE_OPTIONS}
        />
      </div>
      <SelectField
        label="Means of Identification"
        required
        value={form.meansOfIdentification}
        onChange={(v) => update({ meansOfIdentification: v })}
        options={MEANS_OF_IDENTIFICATION_OPTIONS}
      />

      <div className="space-y-2">
        <label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
          Select ID Card Image<span className="ml-0.5 text-error">*</span>
        </label>
        <div
          className="relative flex h-12 cursor-pointer items-center justify-between rounded-lg border border-meristem-grey-150 bg-white px-3 transition-colors hover:border-mtl-blue dark:border-dark-500 dark:bg-dark-700"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          <span className="truncate text-sm text-meristem-grey-500 dark:text-dark-200">
            {selectedFileName || "Upload ID Card"}
          </span>
          {isUploading ? (
            <Spinner className="size-4 shrink-0" />
          ) : (
            <Upload className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
          )}
        </div>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">PDF, JPG, PNG</p>
      </div>

      <Button
        type="button"
        disabled={!isValid || isSaving}
        onClick={handleContinue}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        {isSaving ? "Saving..." : "Continue"}
      </Button>
    </div>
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

function ComprehensiveBeneficiariesStep({ onNext }: { onNext: () => void }) {
  const { data: beneficiariesResponse, isLoading } = useBeneficiaries();
  const beneficiaries = beneficiariesResponse?.data ?? [];

  return (
    <div className="space-y-6">
      <BeneficiariesSection beneficiaries={beneficiaries} isLoading={isLoading} />

      <Button
        type="button"
        disabled={beneficiaries.length === 0}
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Continue
      </Button>
    </div>
  );
}

function BeneficiariesSection({
  beneficiaries,
  isLoading,
}: {
  beneficiaries: Beneficiary[];
  isLoading: boolean;
}) {
  const { mutate: addBeneficiary, isPending: isAdding } = useAddBeneficiary();
  const { mutate: deleteBeneficiary, isPending: isDeleting, variables: deletingId } = useDeleteBeneficiary();

  const [draft, setDraft] = useState<AddBeneficiaryPayload>(EMPTY_BENEFICIARY_DRAFT);
  const isDraftValid = draft.fullName && draft.relationship && draft.phone && draft.email && draft.address;

  const handleAdd = () => {
    if (!isDraftValid) return;
    addBeneficiary(draft, { onSuccess: () => setDraft(EMPTY_BENEFICIARY_DRAFT) });
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Beneficiaries</p>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner className="size-5" />
        </div>
      ) : beneficiaries.length > 0 ? (
        <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500">
          {beneficiaries.map((beneficiary) => (
            <div key={beneficiary.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{beneficiary.fullName}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{beneficiary.relationship}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteBeneficiary(beneficiary.id)}
                disabled={isDeleting && deletingId === beneficiary.id}
                className="text-meristem-grey-400 hover:text-error disabled:opacity-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="space-y-3 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
        <TextField
          label="Full Name"
          required
          placeholder="Enter Full Name"
          value={draft.fullName}
          onChange={(v) => setDraft({ ...draft, fullName: v })}
        />
        <SelectField
          label="Relationship"
          required
          value={draft.relationship}
          onChange={(v) => setDraft({ ...draft, relationship: v })}
          options={BENEFICIARY_RELATIONSHIP_OPTIONS}
        />
        <TextField
          label="Phone Number"
          required
          placeholder="Enter Phone Number"
          value={draft.phone}
          onChange={(v) => setDraft({ ...draft, phone: v })}
        />
        <TextField
          label="Email Address"
          required
          placeholder="Enter Email Address"
          value={draft.email}
          onChange={(v) => setDraft({ ...draft, email: v })}
        />
        <TextField
          label="Address"
          required
          placeholder="Enter Home Address"
          value={draft.address}
          onChange={(v) => setDraft({ ...draft, address: v })}
        />
        <TextField
          label="Value / Percentage (Optional)"
          placeholder="e.g. 25%"
          value={draft.valuesPercentage}
          onChange={(v) => setDraft({ ...draft, valuesPercentage: v })}
        />
        <TextField
          label="Specific Gift (Optional)"
          placeholder="e.g. Family car"
          value={draft.gift}
          onChange={(v) => setDraft({ ...draft, gift: v })}
        />

        <Button
          type="button"
          variant="outline"
          onClick={handleAdd}
          disabled={!isDraftValid || isAdding}
          className="h-12 w-full gap-2 rounded-lg border-0 bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          <Plus className="size-4" />
          {isAdding ? "Adding..." : "Add Beneficiary"}
        </Button>
      </div>
    </div>
  );
}

function ComprehensiveAssetsStep({ onNext }: { onNext: () => void }) {
  const { data: bankDetailsResponse, isLoading: isLoadingBankDetails } = useWillBankDetails();
  const { data: sharesResponse, isLoading: isLoadingShares } = useWillShares();

  const bankDetails = bankDetailsResponse?.data ?? [];
  const shares = sharesResponse?.data ?? [];
  const hasAnyAsset = bankDetails.length > 0 || shares.length > 0;

  return (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-meristem-grey-700 dark:text-white">Assets Details</h3>

      <BankDetailsSection bankDetails={bankDetails} isLoading={isLoadingBankDetails} />
      <SharesSection shares={shares} isLoading={isLoadingShares} />

      <Button
        type="button"
        disabled={!hasAnyAsset}
        onClick={onNext}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Continue
      </Button>
    </div>
  );
}

function SimpleAssetsStep({ uuid, onNext }: { uuid: string; onNext: () => void }) {
  const { data: bankDetailsResponse, isLoading: isLoadingBankDetails } = useWillBankDetails();
  const { data: sharesResponse, isLoading: isLoadingShares } = useWillShares();
  const { data: pfaListResponse, isLoading: isLoadingPfa } = usePfaList();
  const { mutate: saveAssetDetails, isPending: isSaving } = useSaveAssetDetails();

  const bankDetails = bankDetailsResponse?.data ?? [];
  const shares = sharesResponse?.data ?? [];
  const pfaOptions = useMemo(() => pfaListResponse?.data.map((pfa) => pfa.name) ?? [], [pfaListResponse]);

  const [pfa, setPfa] = useState("");
  const [rsaNumber, setRsaNumber] = useState("");

  const hasAnyAsset = bankDetails.length > 0 || shares.length > 0;

  const handleContinue = () => {
    if (!hasAnyAsset) return;
    saveAssetDetails(
      {
        uuid,
        payload: {
          pfa,
          rsaNumber,
          bankDetails: bankDetails.map(toBankDetailPayload),
          shares: shares.map(toSharePayload),
        },
      },
      { onSuccess: onNext }
    );
  };

  return (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-meristem-grey-700 dark:text-white">Assets Details</h3>

      <div className="space-y-3 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
        <SelectField
          label="PFA (Pension Fund Administrator)"
          value={pfa}
          onChange={setPfa}
          options={pfaOptions}
          placeholder={isLoadingPfa ? "Loading..." : "Select PFA"}
        />
        <TextField
          label="RSA (Retirement Savings Account Number)"
          placeholder="Enter RSA Number"
          value={rsaNumber}
          onChange={setRsaNumber}
        />
      </div>

      <BankDetailsSection bankDetails={bankDetails} isLoading={isLoadingBankDetails} />
      <SharesSection shares={shares} isLoading={isLoadingShares} />

      <Button
        type="button"
        disabled={!hasAnyAsset || isSaving}
        onClick={handleContinue}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        {isSaving ? "Saving..." : "Continue"}
      </Button>
    </div>
  );
}

function BankDetailsSection({ bankDetails, isLoading }: { bankDetails: WillBankDetail[]; isLoading: boolean }) {
  const { data: banksResponse, isLoading: isLoadingBanks } = useBanks();
  const { mutate: resolveAccount, isPending: isResolving, data: resolvedData, reset: resetResolve } =
    useResolveAccount();
  const { mutate: addBankDetail, isPending: isAdding } = useAddWillBankDetail();
  const { mutate: deleteBankDetail, isPending: isDeleting, variables: deletingId } = useDeleteWillBankDetail();

  const banks = useMemo(() => banksResponse?.data ?? [], [banksResponse]);
  const bankOptions = useMemo(() => banks.map((bank) => ({ id: bank.bankCode, name: bank.bankName })), [banks]);

  const [draft, setDraft] = useState(EMPTY_BANK_DETAIL_DRAFT);
  const { bankCode, accountNumber, branch, accountType } = draft;

  const selectedBank = banks.find((b) => b.bankCode === bankCode);
  const resolvedName = resolvedData?.data ? resolveAccountDisplayName(resolvedData.data) : null;

  useEffect(() => {
    resetResolve();
    if (bankCode && accountNumber.length === 10) {
      resolveAccount({ accountNumber, bankCode });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankCode, accountNumber]);

  const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setDraft({ ...draft, accountNumber: value });
  };

  const isDraftValid = !!(selectedBank && accountNumber.length === 10 && branch && accountType && resolvedName);

  const handleAdd = () => {
    if (!isDraftValid || !selectedBank || !resolvedName) return;
    addBankDetail(
      {
        bankName: selectedBank.bankName,
        accountNumber,
        branch,
        accountType,
        accountName: resolvedName,
      },
      {
        onSuccess: () => {
          setDraft(EMPTY_BANK_DETAIL_DRAFT);
          resetResolve();
        },
      }
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Bank Details</p>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner className="size-5" />
        </div>
      ) : bankDetails.length > 0 ? (
        <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500">
          {bankDetails.map((bank) => (
            <div key={bank.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{bank.bankName}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{bank.accountNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteBankDetail(bank.id)}
                disabled={isDeleting && deletingId === bank.id}
                className="text-meristem-grey-400 hover:text-error disabled:opacity-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="space-y-3 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
        <div className="space-y-2">
          <label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
            Bank<span className="ml-0.5 text-error">*</span>
          </label>
          <SearchableSelect
            value={selectedBank?.bankName ?? ""}
            onValueChange={(name) => {
              const bank = banks.find((b) => b.bankName === name);
              setDraft({ ...draft, bankCode: bank?.bankCode ?? "" });
            }}
            options={bankOptions}
            placeholder="Select Bank"
            searchPlaceholder="Search banks..."
            isLoading={isLoadingBanks}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
            Account Number<span className="ml-0.5 text-error">*</span>
          </label>
          <Input
            type="text"
            inputMode="numeric"
            placeholder="Enter 10-digit account number"
            value={accountNumber}
            onChange={handleAccountNumberChange}
            maxLength={10}
            className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
          />
          {isResolving && (
            <p className="flex items-center gap-2 text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
              <Spinner className="size-3" />
              Resolving account name...
            </p>
          )}
          {!isResolving && resolvedName && (
            <p className="text-xs font-medium text-msbl-green-750 dark:text-msbl-green">{resolvedName}</p>
          )}
        </div>

        <TextField
          label="Branch"
          required
          placeholder="Enter Branch"
          value={branch}
          onChange={(v) => setDraft({ ...draft, branch: v })}
        />
        <SelectField
          label="Account Type"
          required
          value={accountType}
          onChange={(v) => setDraft({ ...draft, accountType: v })}
          options={accountTypes}
        />

        <Button
          type="button"
          variant="outline"
          onClick={handleAdd}
          disabled={!isDraftValid || isAdding}
          className="h-12 w-full gap-2 rounded-lg border-0 bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          <Plus className="size-4" />
          {isAdding ? "Adding..." : "Add Bank Details"}
        </Button>
      </div>
    </div>
  );
}

function SharesSection({ shares, isLoading }: { shares: WillShare[]; isLoading: boolean }) {
  const { mutate: addShare, isPending: isAdding } = useAddWillShare();
  const { mutate: deleteShare, isPending: isDeleting, variables: deletingId } = useDeleteWillShare();

  const [draft, setDraft] = useState<AddSharePayload>(EMPTY_SHARE_DRAFT);
  const isDraftValid = draft.shareholderName && draft.shareName && draft.cscsNumber && draft.brokerageHouse;

  const handleAdd = () => {
    if (!isDraftValid) return;
    addShare(draft, { onSuccess: () => setDraft(EMPTY_SHARE_DRAFT) });
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Shares</p>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner className="size-5" />
        </div>
      ) : shares.length > 0 ? (
        <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500">
          {shares.map((share) => (
            <div key={share.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{share.shareName}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{share.cscsNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteShare(share.id)}
                disabled={isDeleting && deletingId === share.id}
                className="text-meristem-grey-400 hover:text-error disabled:opacity-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="space-y-3 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
        <TextField
          label="Shareholder Name"
          required
          placeholder="Enter Shareholder Name"
          value={draft.shareholderName}
          onChange={(v) => setDraft({ ...draft, shareholderName: v })}
        />
        <TextField
          label="Share Name"
          required
          placeholder="e.g. Dangote Cement Plc"
          value={draft.shareName}
          onChange={(v) => setDraft({ ...draft, shareName: v })}
        />
        <TextField
          label="CSCS Number"
          required
          placeholder="Enter CSCS Number"
          value={draft.cscsNumber}
          onChange={(v) => setDraft({ ...draft, cscsNumber: v })}
        />
        <SelectField
          label="Brokerage House"
          required
          value={draft.brokerageHouse}
          onChange={(v) => setDraft({ ...draft, brokerageHouse: v })}
          options={brokerageHouses}
        />

        <Button
          type="button"
          variant="outline"
          onClick={handleAdd}
          disabled={!isDraftValid || isAdding}
          className="h-12 w-full gap-2 rounded-lg border-0 bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          <Plus className="size-4" />
          {isAdding ? "Adding..." : "Add Shares"}
        </Button>
      </div>
    </div>
  );
}

function ComprehensiveExecutorStep({ onNext }: { onNext: () => void }) {
  const { data: executorsResponse, isLoading } = useWillExecutors();
  const executors = executorsResponse?.data ?? [];

  return (
    <div className="space-y-6">
      <ExecutorsSection executors={executors} isLoading={isLoading} />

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

function ExecutorsSection({ executors, isLoading }: { executors: WillExecutor[]; isLoading: boolean }) {
  const { mutate: addExecutor, isPending: isAdding } = useAddWillExecutor();
  const { mutate: deleteExecutor, isPending: isDeleting, variables: deletingId } = useDeleteWillExecutor();

  const [draft, setDraft] = useState(EMPTY_EXECUTOR_DRAFT);
  const isDraftValid = draft.executorName && draft.phoneNumber && draft.email;

  const handleAdd = () => {
    if (!isDraftValid) return;
    const payload: AddExecutorPayload = { ...draft, executorOrder: executors.length + 1 };
    addExecutor(payload, { onSuccess: () => setDraft(EMPTY_EXECUTOR_DRAFT) });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Will Executor(s)</p>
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

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Spinner className="size-5" />
        </div>
      ) : executors.length > 0 ? (
        <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500">
          {executors.map((executor) => (
            <div key={executor.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{executor.executorName}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{executor.email}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteExecutor(executor.id)}
                disabled={isDeleting && deletingId === executor.id}
                className="text-meristem-grey-400 hover:text-error disabled:opacity-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="space-y-3 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
        <TextField
          label="Name"
          required
          placeholder="Enter Name"
          value={draft.executorName}
          onChange={(v) => setDraft({ ...draft, executorName: v })}
        />
        <TextField
          label="Phone Number"
          required
          placeholder="Enter Phone Number"
          value={draft.phoneNumber}
          onChange={(v) => setDraft({ ...draft, phoneNumber: v })}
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
          onClick={handleAdd}
          disabled={!isDraftValid || isAdding}
          className="h-12 w-full gap-2 rounded-lg border-0 bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          <Plus className="size-4" />
          {isAdding ? "Adding..." : "Add Executor"}
        </Button>
      </div>
    </div>
  );
}

function SimpleBeneficiariesAndExecutorsStep({ uuid, onNext }: { uuid: string; onNext: () => void }) {
  const { data: executorsResponse, isLoading: isLoadingExecutors } = useWillExecutors();
  const { data: beneficiariesResponse, isLoading: isLoadingBeneficiaries } = useBeneficiaries();
  const { mutate: saveBeneficiariesStage, isPending: isSaving } = useSaveBeneficiariesStage();

  const executors = executorsResponse?.data ?? [];
  const beneficiaries = beneficiariesResponse?.data ?? [];
  const isValid = executors.length > 0 && beneficiaries.length > 0;

  const handleContinue = () => {
    if (!isValid) return;
    saveBeneficiariesStage(
      {
        uuid,
        payload: {
          executors: executors.map(toExecutorPayload),
          beneficiaries: beneficiaries.map(toBeneficiaryPayload),
        },
      },
      { onSuccess: onNext }
    );
  };

  return (
    <div className="space-y-6">
      <ExecutorsSection executors={executors} isLoading={isLoadingExecutors} />
      <BeneficiariesSection beneficiaries={beneficiaries} isLoading={isLoadingBeneficiaries} />

      <Button
        type="button"
        disabled={!isValid || isSaving}
        onClick={handleContinue}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        {isSaving ? "Saving..." : "Continue"}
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
        <ReviewRow label="Will Executor" value={executorName || "None added"} />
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

function SimpleCheckoutStep({
  uuid,
  beneficiaryNames,
  assetLabels,
  executorNames,
  onViewBeneficiaries,
  onViewAssets,
  onSubmitted,
}: {
  uuid: string;
  beneficiaryNames: string[];
  assetLabels: string[];
  executorNames: string;
  onViewBeneficiaries: () => void;
  onViewAssets: () => void;
  onSubmitted: () => void;
}) {
  const { mutate: checkoutWill, isPending: isSubmitting } = useCheckoutWill();
  const [keepCopy, setKeepCopy] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleProceed = () => {
    if (!termsAccepted) return;
    checkoutWill({ uuid, payload: { keepCopy, termsAccepted } }, { onSuccess: onSubmitted });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
        <ReviewRow
          label="Beneficiaries"
          value={beneficiaryNames.join(", ") || "None added"}
          onViewAll={onViewBeneficiaries}
        />
        <ReviewRow
          label="Assets Details"
          value={assetLabels.join(", ") || "None added"}
          onViewAll={onViewAssets}
        />
        <ReviewRow
          label="Will Executor(s)"
          value={executorNames || "None added"}
          onViewAll={onViewBeneficiaries}
        />
      </div>

      <div className="space-y-3 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
        <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
          Would you like Meristem Trustees Limited to keep a copy of the executed Will for you?
        </p>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-meristem-grey-600 dark:text-dark-200">
            <input type="radio" checked={keepCopy} onChange={() => setKeepCopy(true)} />
            Yes
          </label>
          <label className="flex items-center gap-2 text-sm text-meristem-grey-600 dark:text-dark-200">
            <input type="radio" checked={!keepCopy} onChange={() => setKeepCopy(false)} />
            No
          </label>
        </div>
        <div className="space-y-1 text-xs text-meristem-grey-400 dark:text-dark-200">
          <p>
            Will drafting fee of <span className="line-through">₦100,000</span>
          </p>
          <p>Please note that these fees are exclusive of courier charges which varies depending on your location.</p>
        </div>
      </div>

      <label className="flex items-start gap-2 rounded-lg bg-msbl-green-25 p-3 dark:bg-msbl-green/10">
        <input
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          className="mt-0.5"
        />
        <span className="text-xs text-meristem-grey-500 dark:text-meristem-grey-300">
          By checking this box, I confirm that I am at least 18 years of age and I have read and agreed to
          Meristem&apos;s Terms of Service &amp; Privacy Notice.
        </span>
      </label>

      <Button
        type="button"
        onClick={handleProceed}
        disabled={!termsAccepted || isSubmitting}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        {isSubmitting ? "Processing..." : "Proceed"}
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
        <SelectTrigger className="!h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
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
