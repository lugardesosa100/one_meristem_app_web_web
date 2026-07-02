"use client";

import { useState, useRef } from "react";
import { useFirebaseStocks, type FirebaseStock } from "@/hooks/use-firebase-stocks";
import {
  ArrowLeft,
  X,
  FolderOpen,
  Info,
  Plus,
  Search,
  CheckCircle2,
  Camera,
  ChevronRight,
} from "lucide-react";
import {
  SideDialog,
  SideDialogContent,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { FormStepper } from "@/components/ui/form-stepper";
import { Checkbox } from "@/components/ui/checkbox";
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
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// ─── Types ─────────────────────────────────────────────────────────────────

type MainStep = 1 | 2 | 3 | 4 | 5;
type AssetView = null | "stocks" | "banks" | "real-estate" | "pension" | "other";

// ─── Constants ─────────────────────────────────────────────────────────────

const SERVICES = [
  {
    id: "grant-of-probate",
    title: "Procurement of Grant of Probate",
    description:
      "Legal process to validate the deceased's will and authorize the executor to administer the estate.",
  },
  {
    id: "letters-of-administration",
    title: "Procurement of Letters of Administration",
    description:
      "Court authorization to manage and distribute an estate when there is no valid will.",
  },
  {
    id: "bank-certificate",
    title: "Endorsement of Bank Certificate/Asset Gathering Process",
    description:
      "Collecting and verifying all financial assets held by the deceased across various institutions.",
  },
  {
    id: "additional-asset",
    title: "Procurement of Certificate of Additional Asset",
    description:
      "Official documentation for assets not initially covered in the probate or administration grant.",
  },
  {
    id: "amendment",
    title: "Amendment of Grant of Probate/Letters of Administration",
    description:
      "Formally updating or correcting an existing probate grant or letters of administration.",
  },
  {
    id: "power-of-attorney",
    title: "Preparation of Power of Attorney",
    description:
      "Legal document authorizing a representative to act on behalf of the estate or beneficiary.",
  },
  {
    id: "share-transmission",
    title: "Share Transmission Across Registrars",
    description:
      "Transferring share ownership to beneficiaries through multiple registrar bodies.",
  },
];

const ASSET_TYPES = [
  {
    id: "stocks" as AssetView,
    title: "Stocks Assets",
    description: "Add stock holdings owned by the deceased",
  },
  {
    id: "banks" as AssetView,
    title: "Money in Bank Assets",
    description: "Add all the banks where the deceased have funds.",
  },
  {
    id: "real-estate" as AssetView,
    title: "Real Estate Assets",
    description: "Add all real estate properties owed by the deceased.",
  },
  {
    id: "pension" as AssetView,
    title: "Pension Assets",
    description: "Add pension details of the deceased.",
  },
  {
    id: "other" as AssetView,
    title: "Other Assets",
    description: "Add any other assets not listed",
  },
];

const SAMPLE_BANKS = [
  "Access Bank",
  "First Bank",
  "GTBank",
  "United Bank for Africa",
  "Zenith Bank",
  "Stanbic IBTC Bank",
  "Fidelity Bank",
  "Polaris Bank",
  "Keystone Bank",
  "Sterling Bank",
  "Wema Bank",
  "Heritage Bank",
  "Ecobank",
  "Union Bank",
];

const PROPERTY_TYPES = [
  "Residential",
  "Commercial",
  "Industrial",
  "Agricultural",
  "Mixed Use",
];

const PENSION_HOUSES = [
  "Stanbic IBTC Pension",
  "ARM Pension",
  "Trustfund Pensions",
  "NLPC Pension",
  "Leadway Pension",
  "Premium Pension",
  "Crusader Sterling Pensions",
  "Sigma Pensions",
];

// ─── Shared sub-components ─────────────────────────────────────────────────

function InlineFileUpload({
  file,
  onFileChange,
  inputRef,
  placeholder,
}: {
  file: File | null;
  onFileChange: (f: File | null) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  placeholder: string;
}) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "application/pdf"].includes(f.type)) {
      toast.error("Invalid file type", {
        description: "Please upload a JPG, PNG, or PDF file.",
      });
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("File too large", { description: "Maximum 5MB." });
      return;
    }
    onFileChange(f);
    e.target.value = "";
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      className="flex h-12 w-full items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 transition-colors hover:border-[#FBB255]/60 dark:border-dark-300 dark:bg-dark-650"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        className="hidden"
        onChange={handleChange}
      />
      {file ? (
        <>
          <span className="truncate text-sm text-meristem-grey-700 dark:text-dark-100">
            {file.name}
          </span>
          <span
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              onFileChange(null);
            }}
            className="ml-2 shrink-0 text-meristem-grey-400 hover:text-red-500"
          >
            <X className="size-4" />
          </span>
        </>
      ) : (
        <>
          <span className="text-sm text-meristem-grey-300 dark:text-meristem-grey-300">
            {placeholder}
          </span>
          <Camera className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
        </>
      )}
    </button>
  );
}

function FileUploadArea({
  file,
  onFileChange,
  inputRef,
}: {
  file: File | null;
  onFileChange: (f: File | null) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "application/pdf"].includes(f.type)) {
      toast.error("Invalid file type", {
        description: "Please upload a JPG, PNG, or PDF file.",
      });
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("File too large", { description: "Maximum 5MB." });
      return;
    }
    onFileChange(f);
    e.target.value = "";
  }

  return (
    <div>
      <div
        className={cn(
          "cursor-pointer rounded-lg border-2 border-dashed border-meristem-grey-175 p-5 transition-colors hover:border-[#FBB255]/60 dark:border-dark-300",
          file && "border-[#FBB255]/60"
        )}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          className="hidden"
          onChange={handleChange}
        />
        {file ? (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm text-meristem-grey-600 dark:text-dark-100">
              {file.name}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFileChange(null);
              }}
              className="shrink-0 text-meristem-grey-400 hover:text-red-500"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center">
            <FolderOpen className="size-7 text-meristem-grey-300 dark:text-dark-200" />
            <p className="text-sm text-meristem-grey-400 dark:text-dark-200">
              Drag your file(s) to start uploading
            </p>
            <div className="flex w-full items-center gap-3">
              <div className="h-px flex-1 bg-meristem-grey-175 dark:bg-dark-300" />
              <span className="text-xs text-meristem-grey-300 dark:text-dark-200">
                OR
              </span>
              <div className="h-px flex-1 bg-meristem-grey-175 dark:bg-dark-300" />
            </div>
            <button
              type="button"
              className="rounded-md border border-[#FBB255] px-4 py-1.5 text-xs font-medium text-[#FBB255]"
            >
              Browse files
            </button>
          </div>
        )}
      </div>
      <p className="mt-1.5 text-xs text-meristem-grey-300 dark:text-dark-200">
        Only .jpg, .png, and .pdf files are supported (5MB Max)
      </p>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-meristem-grey-75 px-4 py-3 dark:bg-dark-500">
      <p className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
        {children}
      </p>
    </div>
  );
}

function FL({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className={hint ? "space-y-0.5" : undefined}>
        <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
        {hint && (
          <p className="text-xs font-light text-meristem-grey-400 dark:text-dark-200">
            {hint}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── Style constants ────────────────────────────────────────────────────────

const INPUT_CLS =
  "h-12 border border-neutral-350 bg-neutral-50 text-meristem-grey-900 dark:border-dark-300 dark:bg-dark-650 dark:text-dark-100";
const SELECT_CLS =
  "h-12 w-full border border-neutral-350 bg-neutral-50 text-sm dark:border-dark-300 dark:bg-dark-650";
const CHECKBOX_CLS =
  "data-[state=checked]:border-[#FBB255] data-[state=checked]:bg-[#FBB255]";
const BTN_CLS =
  "w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-neutral-50 hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:text-neutral-50 disabled:opacity-100 dark:bg-white dark:text-dark-750 dark:hover:bg-white/90 dark:disabled:bg-dark-400 dark:disabled:text-dark-200";

// ─── Main component ─────────────────────────────────────────────────────────

export function MRPSLNewApplicationFlow({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [step, setStep] = useState<MainStep>(1);
  const [assetView, setAssetView] = useState<AssetView>(null);

  // Step 1 — Deceased Info
  const [hasWill, setHasWill] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [lastAddress, setLastAddress] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [gender, setGender] = useState("");
  const [lastOccupation, setLastOccupation] = useState("");
  const [passportPhoto, setPassportPhoto] = useState<File | null>(null);
  const [deathCertificate, setDeathCertificate] = useState<File | null>(null);
  const passportRef = useRef<HTMLInputElement>(null);
  const deathCertRef = useRef<HTMLInputElement>(null);

  // Step 2 — Services
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // Step 3 — Stocks sub-view
  const [stocksSubView, setStocksSubView] = useState<"select" | "review">("select");
  const [cscsNumber, setCscsNumber] = useState("");
  const [stockSearch, setStockSearch] = useState("");
  const [selectedStocks, setSelectedStocks] = useState<FirebaseStock[]>([]);
  const [stockDocs, setStockDocs] = useState<Record<string, File | null>>({});
  const stockDocRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Step 3 — Banks sub-view
  const [bankSearch, setBankSearch] = useState("");
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);

  // Step 3 — Real Estate sub-view
  const [properties, setProperties] = useState([
    { propertyType: "", address: "", document: null as File | null },
  ]);
  const propDocRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 3 — Pension sub-view
  const [pfaName, setPfaName] = useState("");
  const [pen, setPen] = useState("");
  const [pensionHouse, setPensionHouse] = useState("");
  const [pensionDoc, setPensionDoc] = useState<File | null>(null);
  const pensionDocRef = useRef<HTMLInputElement>(null);

  // Step 3 — Other Assets sub-view
  const [otherAssets, setOtherAssets] = useState([
    { assetName: "", institution: "", document: null as File | null },
  ]);
  const otherDocRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Firebase stocks — load when dialog is open
  const {
    data: allStocks = [],
    isLoading: stocksLoading,
    isError: stocksError,
  } = useFirebaseStocks(open);

  const filteredStocks = allStocks.filter(
    (s) =>
      s.sk_dc.toLowerCase().includes(stockSearch.toLowerCase()) ||
      s.sk_id.toLowerCase().includes(stockSearch.toLowerCase())
  );
  const filteredBanks = SAMPLE_BANKS.filter((b) =>
    b.toLowerCase().includes(bankSearch.toLowerCase())
  );

  // Asset counts for hub badges
  const assetCounts: Record<string, number> = {
    stocks: selectedStocks.length,
    banks: selectedBanks.length,
    "real-estate": properties.filter((p) => p.propertyType || p.address).length,
    pension: pfaName || pen ? 1 : 0,
    other: otherAssets.filter((a) => a.assetName).length,
  };

  // ─ Reset
  function resetForm() {
    setStep(1);
    setAssetView(null);
    setHasWill(""); setFullName(""); setEmail(""); setPhone("");
    setLastAddress(""); setMaritalStatus(""); setGender(""); setLastOccupation("");
    setPassportPhoto(null); setDeathCertificate(null);
    setSelectedServices([]);
    setStocksSubView("select");
    setCscsNumber(""); setStockSearch(""); setSelectedStocks([]); setStockDocs({});
    setBankSearch(""); setSelectedBanks([]);
    setProperties([{ propertyType: "", address: "", document: null }]);
    setPfaName(""); setPen(""); setPensionHouse(""); setPensionDoc(null);
    setOtherAssets([{ assetName: "", institution: "", document: null }]);
  }

  function handleDialogOpenChange(o: boolean) {
    if (!o) setTimeout(resetForm, 300);
    onOpenChange(o);
  }

  // ─ Navigation
  function handleBack() {
    if (assetView === "stocks" && stocksSubView === "review") {
      setStocksSubView("select");
      return;
    }
    if (assetView !== null) {
      if (assetView === "stocks") setStocksSubView("select");
      setAssetView(null);
      return;
    }
    if (step === 1) { onOpenChange(false); setTimeout(resetForm, 300); return; }
    setStep((p) => (p - 1) as MainStep);
  }

  function handleNext() {
    if (assetView === "stocks" && stocksSubView === "select") {
      setStocksSubView("review");
      return;
    }
    if (assetView === "stocks" && stocksSubView === "review") {
      setAssetView(null);
      return;
    }
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else if (step === 4) setStep(5);
  }

  // ─ Toggles
  function toggleService(id: string) {
    setSelectedServices((p) =>
      p.includes(id) ? p.filter((s) => s !== id) : [...p, id]
    );
  }
  function toggleStock(stock: FirebaseStock) {
    setSelectedStocks((p) =>
      p.some((s) => s.sk_id === stock.sk_id)
        ? p.filter((s) => s.sk_id !== stock.sk_id)
        : [...p, stock]
    );
  }
  function toggleBank(name: string) {
    setSelectedBanks((p) =>
      p.includes(name) ? p.filter((b) => b !== name) : [...p, name]
    );
  }

  // ─ Validation
  const step1Valid =
    !!hasWill && !!fullName && !!email && !!phone && !!lastAddress &&
    !!maritalStatus && !!gender && !!lastOccupation &&
    !!passportPhoto && !!deathCertificate;
  const step2Valid = selectedServices.length > 0;

  function isNextDisabled() {
    if (assetView === "stocks" && stocksSubView === "select") return selectedStocks.length === 0;
    if (step === 1) return !step1Valid;
    if (step === 2) return !step2Valid;
    return false;
  }

  function getButtonLabel() {
    if (assetView === "stocks" && stocksSubView === "select") return "Done";
    if (assetView === "stocks" && stocksSubView === "review") return "Save";
    if (step === 1) return "Proceed";
    if (step === 2) return "Continue";
    if (step === 3) return "Review Application";
    if (step === 4) return "Submit Application";
    return "Continue";
  }

  // ─ Header content
  function getTitle() {
    if (assetView === "stocks") return "Stocks Assets";
    if (assetView === "banks") return "Money in Bank Assets";
    if (assetView === "real-estate") return "Real Estate Assets";
    if (assetView === "pension") return "Pension Assets";
    if (assetView === "other") return "Other Assets";
    if (step === 1) return "Deceased Information";
    if (step === 2) return "Select Services";
    if (step === 3) return "Declare Assets";
    if (step === 4) return "Review Application";
    return "";
  }

  function getSubtitle() {
    if (assetView !== null) return null;
    if (step === 1) return "This helps us determine the appropriate probate process.";
    if (step === 2) return "Choose the services you need and provide details of the assets involved.";
    if (step === 3) return "Provide details of the assets involved.";
    return null;
  }

  const showStepper = step <= 3 && assetView === null;
  const showFooter = (step < 5 && assetView === null) || assetView === "stocks";

  return (
    <SideDialog open={open} onOpenChange={handleDialogOpenChange}>
      <SideDialogContent className="sm:max-w-[520px]" side="right">

        {/* ── Header ── */}
        {step < 5 && (
          <div className="flex shrink-0 flex-col gap-3 px-5 pb-3 pt-8 sm:gap-4 sm:px-8 sm:pb-4 sm:pt-10">
            <button
              onClick={handleBack}
              className="w-fit rounded-full bg-meristem-grey-75 p-1.5 text-meristem-grey-600 transition-colors dark:bg-dark-600 dark:text-dark-100 dark:hover:bg-dark-500"
            >
              <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
            </button>

            <div>
              <h2 className="text-base font-medium text-meristem-grey-650 dark:text-white sm:text-lg">
                {getTitle()}
              </h2>
              {getSubtitle() && (
                <p className="mt-0.5 text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                  {getSubtitle()}
                </p>
              )}
            </div>

            {showStepper && (
              <FormStepper totalSteps={3} currentStep={step} className="mt-0.5" />
            )}
          </div>
        )}

        {/* ── Body ── */}
        <SideDialogBody
          className={step === 5 ? "flex items-center justify-center" : ""}
        >

          {/* ────────── Step 1: Deceased Information ────────── */}
          {step === 1 && (
            <div className="space-y-5 pb-2">
              <FL label="Does the deceased have a will?" required>
                <Select value={hasWill} onValueChange={setHasWill}>
                  <SelectTrigger className={SELECT_CLS}>
                    <SelectValue placeholder="Select Option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </FL>

              <FL label="Deceased Full Name" required>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)}
                  placeholder="Initials Name" className={INPUT_CLS} />
              </FL>

              <FL label="Deceased Email Address">
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Email Address" className={INPUT_CLS} />
              </FL>

              <FL label="Deceased Phone Number">
                <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter Phone Number" className={INPUT_CLS} />
              </FL>

              <FL label="Deceased Last Address" required>
                <Input value={lastAddress} onChange={(e) => setLastAddress(e.target.value)}
                  placeholder="Address" className={INPUT_CLS} />
              </FL>

              <div className="grid grid-cols-2 gap-3">
                <FL label="Deceased Marital Status" required>
                  <Select value={maritalStatus} onValueChange={setMaritalStatus}>
                    <SelectTrigger className={SELECT_CLS}>
                      <SelectValue placeholder="Select Option" />
                    </SelectTrigger>
                    <SelectContent>
                      {["Single", "Married", "Divorced", "Widow", "Widower"].map((s) => (
                        <SelectItem key={s} value={s.toLowerCase()}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FL>

                <FL label="Deceased Gender" required>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger className={SELECT_CLS}>
                      <SelectValue placeholder="Select Option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </FL>
              </div>

              <FL label="Deceased Last Occupation" required>
                <Input value={lastOccupation} onChange={(e) => setLastOccupation(e.target.value)}
                  placeholder="Deceased Last Occupation" className={INPUT_CLS} />
              </FL>

              <FL
                label="Deceased Passport Photo"
                hint="Upload a clear passport photograph of the deceased"
                required
              >
                <InlineFileUpload
                  file={passportPhoto}
                  onFileChange={setPassportPhoto}
                  inputRef={passportRef}
                  placeholder="Upload Photo"
                />
              </FL>

              <FL
                label="Deceased Death Certificate"
                hint="Upload the official death certificate of the deceased"
                required
              >
                <InlineFileUpload
                  file={deathCertificate}
                  onFileChange={setDeathCertificate}
                  inputRef={deathCertRef}
                  placeholder="Upload Certificate"
                />
              </FL>
            </div>
          )}

          {/* ────────── Step 2: Select Services ────────── */}
          {step === 2 && (
            <div className="space-y-4 pb-2">
              <div className="">Service types</div>
              <SectionLabel >Service types</SectionLabel>
              <div className="divide-y divide-neutral-350 dark:divide-dark-300">
                {SERVICES.map((svc) => {
                  const checked = selectedServices.includes(svc.id);
                  return (
                    <div
                      key={svc.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleService(svc.id)}
                      onKeyDown={(e) => e.key === "Enter" && toggleService(svc.id)}
                      className="flex w-full cursor-pointer items-center gap-3 py-3.5 text-left transition-colors"
                    >
                      <span className="flex-1 text-sm font-normal leading-snug text-meristem-grey-700 dark:text-white">
                        {svc.title}
                      </span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            onClick={(e) => e.stopPropagation()}
                            className="shrink-0 text-meristem-grey-400 hover:text-meristem-grey-600 dark:text-dark-200"
                          >
                            <Info className="size-4" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-[200px] text-xs leading-relaxed">
                          {svc.description}
                        </TooltipContent>
                      </Tooltip>
                      <Checkbox
                        checked={checked}
                        className={cn("shrink-0", CHECKBOX_CLS)}
                        onCheckedChange={() => toggleService(svc.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ────────── Step 3: Declare Assets (hub) ────────── */}
          {step === 3 && assetView === null && (
            <div className="space-y-2 pb-2">
              {ASSET_TYPES.map((asset) => {
                const count = assetCounts[asset.id as string] ?? 0;
                return (
                  <button
                    key={asset.id as string}
                    type="button"
                    onClick={() => setAssetView(asset.id)}
                    className="flex w-full items-center gap-4 rounded-xl border border-neutral-350 bg-neutral-50 px-4 py-4 text-left transition-colors hover:border-[#FBB255]/40 hover:bg-[#FFF6E6]/30 dark:border-dark-300 dark:bg-dark-650 dark:hover:border-[#FBB255]/30"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-normal text-meristem-grey-700 dark:text-white">
                        {asset.title}
                      </p>
                      <p className="mt-0.5 text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                        {asset.description}
                      </p>
                      {count > 0 && (
                        <span className="mt-1.5 inline-flex items-center rounded-full bg-[#E8F9F0] px-2.5 py-0.5 text-xs font-normal text-[#28B67A] dark:bg-[#28B67A]/10 dark:text-[#28B67A]">
                          {count} {asset.id === "stocks" ? "stock" : asset.id === "banks" ? "bank" : "item"}{count !== 1 ? "s" : ""} added
                        </span>
                      )}
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
                  </button>
                );
              })}
            </div>
          )}

          {/* ────────── Step 3 sub-views ────────── */}

          {/* Stocks — select sub-view */}
          {step === 3 && assetView === "stocks" && stocksSubView === "select" && (
            <div className="space-y-5 pb-2">
              <FL label="CSCS" required>
                <Input value={cscsNumber} onChange={(e) => setCscsNumber(e.target.value)}
                  placeholder="Enter CSCS" className={INPUT_CLS} />
              </FL>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-350 dark:bg-dark-300" />
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">OR</span>
                <div className="h-px flex-1 bg-neutral-350 dark:bg-dark-300" />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
                  Search Stocks
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300" />
                  <Input value={stockSearch} onChange={(e) => setStockSearch(e.target.value)}
                    placeholder="Search instruments..." className={cn(INPUT_CLS, "pl-9")} />
                </div>

                {stocksError && (
                  <p className="text-xs text-red-500">Failed to load stocks. Please try again.</p>
                )}

                <div className="max-h-64 divide-y divide-neutral-350 overflow-y-auto rounded-lg border border-neutral-350 dark:divide-dark-300 dark:border-dark-300">
                  {stocksLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="size-5 animate-spin rounded-full border-2 border-neutral-300 border-t-[#FBB255]" />
                    </div>
                  ) : filteredStocks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-meristem-grey-400 dark:text-dark-200">
                      No stocks found
                    </p>
                  ) : (
                    filteredStocks.map((stock) => {
                      const isSelected = selectedStocks.some((s) => s.sk_id === stock.sk_id);
                      return (
                        <div
                          key={stock.sk_id}
                          role="button"
                          tabIndex={0}
                          onClick={() => toggleStock(stock)}
                          onKeyDown={(e) => e.key === "Enter" && toggleStock(stock)}
                          className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-500"
                        >
                          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-200 dark:bg-dark-400">
                            {stock.lg_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={stock.lg_url} alt={stock.sk_id}
                                className="size-full object-contain"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                            ) : (
                              <span className="text-[10px] font-bold text-meristem-grey-400">
                                {stock.sk_id.slice(0, 2)}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1 text-left">
                            <p className="truncate text-sm font-normal text-meristem-grey-700 dark:text-dark-100">
                              {stock.sk_dc}
                            </p>
                            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                              {stock.sk_id}{stock.ct_pr ? ` · ₦${stock.ct_pr}` : ""}
                            </p>
                          </div>
                          <Checkbox checked={isSelected} className={cn("shrink-0", CHECKBOX_CLS)}
                            onCheckedChange={() => toggleStock(stock)} onClick={(e) => e.stopPropagation()} />
                        </div>
                      );
                    })
                  )}
                </div>

                {selectedStocks.length > 0 && (
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    {selectedStocks.length} instrument{selectedStocks.length !== 1 ? "s" : ""} selected
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Stocks — review sub-view */}
          {step === 3 && assetView === "stocks" && stocksSubView === "review" && (
            <div className="space-y-4 pb-2">
              <p className="text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                Add stock holdings owned by the deceased
              </p>

              <div className="space-y-3">
                {selectedStocks.map((stock) => (
                  <div key={stock.sk_id} className="rounded-xl border border-neutral-350 p-4 dark:border-dark-300">
                    {/* Stock header */}
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-200 dark:bg-dark-400">
                        {stock.lg_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={stock.lg_url} alt={stock.sk_id} className="size-full object-contain"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                        ) : (
                          <span className="text-[10px] font-bold text-meristem-grey-400">
                            {stock.sk_id.slice(0, 2)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-meristem-grey-700 dark:text-dark-100">
                          {stock.sk_id}
                        </p>
                        <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">
                          {stock.sk_dc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStocks((p) => p.filter((s) => s.sk_id !== stock.sk_id));
                          setStockDocs((p) => { const n = { ...p }; delete n[stock.sk_id]; return n; });
                        }}
                        className="shrink-0 rounded bg-error-75 px-3 py-1 text-xs font-medium text-error transition-colors hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20"
                      >
                        Delete
                      </button>
                    </div>

                    {/* Document upload */}
                    <div className="mt-3 space-y-1">
                      <input
                        ref={(el) => { stockDocRefs.current[stock.sk_id] = el; }}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) { setStockDocs((p) => ({ ...p, [stock.sk_id]: f })); e.target.value = ""; }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => stockDocRefs.current[stock.sk_id]?.click()}
                        className="flex w-full items-center gap-2 rounded-md border border-dashed border-neutral-350 px-3 py-2.5 text-left transition-colors hover:border-[#FBB255]/50 dark:border-dark-300"
                      >
                        <Plus className="size-3.5 shrink-0 text-meristem-grey-400" />
                        <span className="truncate text-xs text-meristem-grey-275 dark:text-dark-200">
                          {stockDocs[stock.sk_id]
                            ? stockDocs[stock.sk_id]!.name
                            : "proof of ownership (optional)"}
                        </span>
                      </button>
                      <p className="text-[11px] text-meristem-grey-300 dark:text-dark-300">
                        PDF, JPG, PNG • Max 5MB
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add more stocks */}
              <button
                type="button"
                onClick={() => setStocksSubView("select")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border border-neutral-350 py-3 text-sm text-meristem-grey-500 transition-colors hover:border-[#FBB255]/50 hover:text-[#FBB255] dark:border-dark-300 dark:text-dark-200"
              >
                <Plus className="size-4" />
                Add New Stocks
              </button>
            </div>
          )}

          {/* Banks */}
          {step === 3 && assetView === "banks" && (
            <div className="space-y-4 pb-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300" />
                <Input value={bankSearch} onChange={(e) => setBankSearch(e.target.value)}
                  placeholder="Search banks..." className={cn(INPUT_CLS, "pl-9")} />
              </div>
              <div className="max-h-80 divide-y divide-neutral-350 overflow-y-auto rounded-lg border border-neutral-350 dark:divide-dark-300 dark:border-dark-300">
                {filteredBanks.map((bank) => (
                  <div
                    key={bank}
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleBank(bank)}
                    onKeyDown={(e) => e.key === "Enter" && toggleBank(bank)}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-500"
                  >
                    <span className="text-sm text-meristem-grey-700 dark:text-dark-100">{bank}</span>
                    <Checkbox checked={selectedBanks.includes(bank)} className={cn("shrink-0", CHECKBOX_CLS)}
                      onCheckedChange={() => toggleBank(bank)} onClick={(e) => e.stopPropagation()} />
                  </div>
                ))}
              </div>
              {selectedBanks.length > 0 && (
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  {selectedBanks.length} bank{selectedBanks.length !== 1 ? "s" : ""} selected
                </p>
              )}
            </div>
          )}

          {/* Real Estate */}
          {step === 3 && assetView === "real-estate" && (
            <div className="space-y-6 pb-2">
              {properties.map((prop, idx) => (
                <div key={idx} className="space-y-4">
                  {properties.length > 1 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-meristem-grey-650 dark:text-dark-100">
                        Property {idx + 1}
                      </span>
                      <button type="button"
                        onClick={() => setProperties((p) => p.filter((_, i) => i !== idx))}
                        className="text-meristem-grey-400 hover:text-red-500 transition-colors">
                        <X className="size-4" />
                      </button>
                    </div>
                  )}

                  <FL label="Property Type" required>
                    <Select value={prop.propertyType}
                      onValueChange={(v) => setProperties((p) => p.map((x, i) => i === idx ? { ...x, propertyType: v } : x))}>
                      <SelectTrigger className={SELECT_CLS}>
                        <SelectValue placeholder="Select Property Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {PROPERTY_TYPES.map((t) => (
                          <SelectItem key={t} value={t.toLowerCase()}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FL>

                  <FL label="Property Address" required>
                    <Input value={prop.address}
                      onChange={(e) => setProperties((p) => p.map((x, i) => i === idx ? { ...x, address: e.target.value } : x))}
                      placeholder="Enter property address" className={INPUT_CLS} />
                  </FL>

                  <FL label="Certificate of Occupancy (C of O)">
                    <div
                      className={cn(
                        "cursor-pointer rounded-lg border-2 border-dashed border-meristem-grey-175 p-4 transition-colors hover:border-[#FBB255]/60 dark:border-dark-300",
                        prop.document && "border-[#FBB255]/60"
                      )}
                      onClick={() => propDocRefs.current[idx]?.click()}
                    >
                      <input ref={(el) => { propDocRefs.current[idx] = el; }} type="file"
                        accept=".jpg,.jpeg,.png,.pdf" className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) { setProperties((p) => p.map((x, i) => i === idx ? { ...x, document: f } : x)); e.target.value = ""; }
                        }} />
                      {prop.document ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm text-meristem-grey-600 dark:text-dark-100">{prop.document.name}</span>
                          <button type="button" onClick={(e) => { e.stopPropagation(); setProperties((p) => p.map((x, i) => i === idx ? { ...x, document: null } : x)); }}
                            className="shrink-0 text-meristem-grey-400 hover:text-red-500"><X className="size-4" /></button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <FolderOpen className="size-5 shrink-0 text-meristem-grey-300 dark:text-dark-200" />
                          <span className="text-xs text-meristem-grey-400 dark:text-dark-200">Click to upload C of O</span>
                        </div>
                      )}
                    </div>
                  </FL>

                  {idx < properties.length - 1 && (
                    <div className="border-b border-neutral-350 dark:border-dark-300" />
                  )}
                </div>
              ))}
              <button type="button"
                onClick={() => setProperties((p) => [...p, { propertyType: "", address: "", document: null }])}
                className="flex items-center gap-2 text-sm font-normal text-[#FBB255] transition-opacity hover:opacity-75">
                <Plus className="size-4" /> Add Another Property
              </button>
            </div>
          )}

          {/* Pension */}
          {step === 3 && assetView === "pension" && (
            <div className="space-y-5 pb-2">
              <FL label="PFA Name" required>
                <Input value={pfaName} onChange={(e) => setPfaName(e.target.value)}
                  placeholder="Enter PFA name" className={INPUT_CLS} />
              </FL>
              <FL label="PEN (Pension Employer Number)" required>
                <Input value={pen} onChange={(e) => setPen(e.target.value)}
                  placeholder="Enter PEN" className={INPUT_CLS} />
              </FL>
              <FL label="Pension House">
                <Select value={pensionHouse} onValueChange={setPensionHouse}>
                  <SelectTrigger className={SELECT_CLS}>
                    <SelectValue placeholder="Select Pension House" />
                  </SelectTrigger>
                  <SelectContent>
                    {PENSION_HOUSES.map((h) => (
                      <SelectItem key={h} value={h}>{h}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FL>
              <FL label="Pension Document">
                <FileUploadArea file={pensionDoc} onFileChange={setPensionDoc} inputRef={pensionDocRef} />
              </FL>
            </div>
          )}

          {/* Other Assets */}
          {step === 3 && assetView === "other" && (
            <div className="space-y-6 pb-2">
              {otherAssets.map((asset, idx) => (
                <div key={idx} className="space-y-4">
                  {otherAssets.length > 1 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-meristem-grey-650 dark:text-dark-100">Asset {idx + 1}</span>
                      <button type="button" onClick={() => setOtherAssets((p) => p.filter((_, i) => i !== idx))}
                        className="text-meristem-grey-400 hover:text-red-500 transition-colors"><X className="size-4" /></button>
                    </div>
                  )}
                  <FL label="Asset Name" required>
                    <Input value={asset.assetName}
                      onChange={(e) => setOtherAssets((p) => p.map((x, i) => i === idx ? { ...x, assetName: e.target.value } : x))}
                      placeholder="Enter asset name" className={INPUT_CLS} />
                  </FL>
                  <FL label="Institution" required>
                    <Input value={asset.institution}
                      onChange={(e) => setOtherAssets((p) => p.map((x, i) => i === idx ? { ...x, institution: e.target.value } : x))}
                      placeholder="Enter institution name" className={INPUT_CLS} />
                  </FL>
                  <FL label="Supporting Document">
                    <div
                      className={cn(
                        "cursor-pointer rounded-lg border-2 border-dashed border-meristem-grey-175 p-4 transition-colors hover:border-[#FBB255]/60 dark:border-dark-300",
                        asset.document && "border-[#FBB255]/60"
                      )}
                      onClick={() => otherDocRefs.current[idx]?.click()}
                    >
                      <input ref={(el) => { otherDocRefs.current[idx] = el; }} type="file"
                        accept=".jpg,.jpeg,.png,.pdf" className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) { setOtherAssets((p) => p.map((x, i) => i === idx ? { ...x, document: f } : x)); e.target.value = ""; }
                        }} />
                      {asset.document ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm text-meristem-grey-600 dark:text-dark-100">{asset.document.name}</span>
                          <button type="button" onClick={(e) => { e.stopPropagation(); setOtherAssets((p) => p.map((x, i) => i === idx ? { ...x, document: null } : x)); }}
                            className="shrink-0 text-meristem-grey-400 hover:text-red-500"><X className="size-4" /></button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <FolderOpen className="size-5 shrink-0 text-meristem-grey-300 dark:text-dark-200" />
                          <span className="text-xs text-meristem-grey-400 dark:text-dark-200">Click to upload document</span>
                        </div>
                      )}
                    </div>
                  </FL>
                  {idx < otherAssets.length - 1 && <div className="border-b border-neutral-350 dark:border-dark-300" />}
                </div>
              ))}
              <button type="button"
                onClick={() => setOtherAssets((p) => [...p, { assetName: "", institution: "", document: null }])}
                className="flex items-center gap-2 text-sm font-normal text-[#FBB255] transition-opacity hover:opacity-75">
                <Plus className="size-4" /> Add Another Asset
              </button>
            </div>
          )}

          {/* ────────── Step 4: Review Application ────────── */}
          {step === 4 && (
            <div className="space-y-6 pb-2">
              <div className="space-y-3">
                <SectionLabel>Deceased Information</SectionLabel>
                <div>
                  {[
                    ["Full Name", fullName],
                    ["Email Address", email],
                    ["Phone Number", phone],
                    ["Last Address", lastAddress],
                    ["Marital Status", maritalStatus],
                    ["Gender", gender],
                    ["Last Occupation", lastOccupation],
                    ["Has Will", hasWill === "yes" ? "Yes" : "No"],
                    ["Passport Photo", passportPhoto?.name ?? "—"],
                    ["Death Certificate", deathCertificate?.name ?? "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-4 border-b border-neutral-350/60 py-2.5 last:border-0 dark:border-dark-300/60">
                      <span className="shrink-0 text-xs text-meristem-grey-400 dark:text-dark-200">{label}</span>
                      <span className="max-w-[55%] truncate text-right text-xs text-meristem-grey-700 dark:text-dark-100">{value || "—"}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <SectionLabel>Selected Services</SectionLabel>
                {selectedServices.length > 0 ? (
                  <div className="space-y-2">
                    {selectedServices.map((id) => {
                      const svc = SERVICES.find((s) => s.id === id);
                      return (
                        <div key={id} className="flex items-start gap-2.5">
                          <div className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#FBB255]" />
                          <span className="text-xs text-meristem-grey-700 dark:text-dark-100">{svc?.title}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">No services selected</p>
                )}
              </div>

              <div className="space-y-4">
                <SectionLabel>Declared Assets</SectionLabel>
                {selectedStocks.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">Stocks</p>
                    <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                      {selectedStocks.map((s) => s.sk_dc).join(", ")}
                      {cscsNumber ? ` · CSCS: ${cscsNumber}` : ""}
                    </p>
                  </div>
                )}
                {selectedBanks.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">Banks</p>
                    <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{selectedBanks.join(", ")}</p>
                  </div>
                )}
                {properties.some((p) => p.propertyType || p.address) && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">Real Estate</p>
                    {properties.filter((p) => p.propertyType || p.address).map((p, i) => (
                      <p key={i} className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        {p.propertyType ? `${p.propertyType.charAt(0).toUpperCase()}${p.propertyType.slice(1)} — ` : ""}{p.address || "No address"}
                      </p>
                    ))}
                  </div>
                )}
                {(pfaName || pen) && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">Pension</p>
                    <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                      {pfaName}{pen ? ` — PEN: ${pen}` : ""}{pensionHouse ? ` (${pensionHouse})` : ""}
                    </p>
                  </div>
                )}
                {otherAssets.some((a) => a.assetName) && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">Other Assets</p>
                    {otherAssets.filter((a) => a.assetName).map((a, i) => (
                      <p key={i} className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        {a.assetName}{a.institution ? ` — ${a.institution}` : ""}
                      </p>
                    ))}
                  </div>
                )}
                {!selectedStocks.length && !selectedBanks.length &&
                  !properties.some((p) => p.propertyType || p.address) &&
                  !pfaName && !otherAssets.some((a) => a.assetName) && (
                    <p className="text-xs text-meristem-grey-400 dark:text-dark-200">No assets declared</p>
                  )}
              </div>
            </div>
          )}

          {/* ────────── Step 5: Success ────────── */}
          {step === 5 && (
            <div className="flex flex-col items-center gap-6 py-12 text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-[#FFF6E6] dark:bg-[#FBB255]/10">
                <CheckCircle2 className="size-10 text-[#FBB255]" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-medium text-meristem-grey-650 dark:text-white">
                  Application Under Review
                </h2>
                <p className="max-w-[280px] text-sm font-light leading-relaxed text-meristem-grey-400 dark:text-dark-200">
                  Your probate application has been submitted successfully. Our team will review and get back to you shortly.
                </p>
              </div>
              <button
                onClick={() => { onOpenChange(false); setTimeout(resetForm, 300); }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-dark-750 px-6 py-3 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 dark:bg-white dark:text-dark-750 dark:hover:bg-meristem-grey-100"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </SideDialogBody>

        {/* ── Footer ── */}
        {showFooter && (
          <SideDialogFooter>
            <Button
              disabled={isNextDisabled()}
              onClick={handleNext}
              className={BTN_CLS}
            >
              {getButtonLabel()}
            </Button>
          </SideDialogFooter>
        )}
      </SideDialogContent>
    </SideDialog>
  );
}
