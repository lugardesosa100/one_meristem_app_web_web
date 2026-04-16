"use client";

import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, Info, X, FolderOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormStepper } from "@/components/ui/form-stepper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { authApi } from "@/lib/api/auth";
import type { Country, AddressVerificationPayload } from "@/lib/api/auth";
import { handleApiError } from "@/lib/axios";

function countryCodeToFlag(code: string): string {
  return code
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}

const UTILITY_BILL_TYPES = [
  { label: "Electricity Bill", value: "ELECTRICITY_BILL" },
  { label: "Water Bill", value: "WATER_BILL" },
  { label: "Waste Bill", value: "WASTE_BILL" },
  { label: "Internet Bill", value: "INTERNET_BILL" },
  { label: "Bank Statement", value: "BANK_STATEMENT" },
  { label: "Full Tenancy Agreement", value: "FULL_TENANCY_AGREEMENT" },
  { label: "Lease Agreement", value: "LEASE_AGREEMENT" },
  { label: "Land Use Charge", value: "LAND_USE_CHARGE" },
  { label: "Notarised Document", value: "NOTARISED_DOCUMENT" },
];

type ResidencyStatus = "" | "yes" | "no";

interface ProofOfAddressFlowProps {
  onBack: () => void;
  onComplete?: () => void;
}

export function ProofOfAddressFlow({ onBack, onComplete }: ProofOfAddressFlowProps) {
  const [step, setStep] = useState(1);
  const [residencyStatus, setResidencyStatus] = useState<ResidencyStatus>("");
  const [country, setCountry] = useState("");
  const [houseAddress, setHouseAddress] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [zipOrPostalCode, setZipOrPostalCode] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const countryRef = useRef<HTMLDivElement>(null);

  const [addressFile, setAddressFile] = useState<File | null>(null);
  const addressFileRef = useRef<HTMLInputElement>(null);

  // Fetch countries from API
  const { data: countriesData, isLoading: isLoadingCountries } = useQuery({
    queryKey: ["onboard-countries"],
    queryFn: () => authApi.getCountries(),
  });

  // Find Nigeria's country ID for fetching states when resident
  const nigeriaCountry = countriesData?.data?.find(
    (c) => c.codeShort === "NG" || c.name.toLowerCase() === "nigeria"
  );

  // Find selected country object
  const selectedCountryObj = countriesData?.data?.find(
    (c) => String(c.id) === country
  );

  // Fetch states for the selected country (Nigeria when resident, selected country when non-resident)
  const countryIdForStates = residencyStatus === "yes"
    ? nigeriaCountry?.id
    : selectedCountryObj?.id;

  const { data: statesData, isLoading: isLoadingStates } = useQuery({
    queryKey: ["onboard-states", countryIdForStates],
    queryFn: () => authApi.getStates(countryIdForStates!),
    enabled: !!countryIdForStates,
  });

  const apiCountries = countriesData?.data ?? [];
  const filteredCountries = apiCountries.filter((c: Country) => {
    const matchesSearch = c.name.toLowerCase().includes(countrySearch.toLowerCase());
    if (residencyStatus === "no") {
      return matchesSearch && c.codeShort !== "NG";
    }
    return matchesSearch;
  });

  const selectedCountry = apiCountries.find((c: Country) => String(c.id) === country);

  // Submit address mutation
  const { mutate: submitAddress, isPending: isSubmitting } = useMutation({
    mutationFn: (payload: AddressVerificationPayload) => authApi.submitAddress(payload),
    onSuccess: (data) => {
      toast.success(data.data?.message || "Address submitted successfully");
      onComplete?.();
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      const errorMessage = apiError.errors?.length
        ? String(apiError.errors[0])
        : apiError.message;
      toast.error("Failed to submit address", {
        description: errorMessage,
      });
    },
  });

  const handleFileChange = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      setter: (f: File | null) => void
    ) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const validTypes = [
        "image/jpeg",
        "image/png",
        "image/svg+xml",
        "application/pdf",
      ];
      const maxSize = 5 * 1024 * 1024;
      if (!validTypes.includes(file.type)) {
        toast.error("Invalid file type", {
          description: "Please upload a JPG, PNG, SVG or PDF file.",
        });
        return;
      }
      if (file.size > maxSize) {
        toast.error("File too large", {
          description: "Please upload a file smaller than 5MB.",
        });
        return;
      }
      setter(file);
    },
    []
  );

  // For residents: all on one page. For non-residents step 1: just country
  const isStep1Valid = () => {
    if (!residencyStatus) return false;
    if (residencyStatus === "no") return !!country;
    // Resident: everything on one page
    if (residencyStatus === "yes") {
      return !!(houseAddress && state && city && landmark && documentType && addressFile);
    }
    return false;
  };

  // Non-resident step 2: address details
  const isStep2Valid = () => {
    return !!(houseAddress && state && city && landmark && zipOrPostalCode && addressFile);
  };

  const handleSubmit = () => {
    const countryId = residencyStatus === "yes"
      ? nigeriaCountry?.id ?? 1
      : Number(country);

    const payload: AddressVerificationPayload = {
      liveInNigeria: residencyStatus === "yes",
      fileKey: addressFile?.name ?? "",
      fileType: "DOCUMENT",
      contentType: addressFile?.type ?? "application/pdf",
      houseAddress,
      city,
      state,
      landmark,
      countryId,
      utilityBillType: residencyStatus === "yes" ? documentType : "NOTARISED_DOCUMENT",
    };

    if (residencyStatus === "no") {
      payload.zipOrPostalCode = zipOrPostalCode;
    }

    submitAddress(payload);
  };

  const handleContinue = () => {
    if (residencyStatus === "yes") {
      // Resident: single page, submit directly
      handleSubmit();
    } else if (step === 1) {
      // Non-resident: go to step 2
      setStep(2);
    } else {
      // Non-resident step 2: submit
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (residencyStatus === "no" && step === 2) {
      setStep(1);
      return;
    }
    onBack();
  };

  // Resident: show both steps filled. Non-resident: step 1 or 2
  const currentStep = residencyStatus === "yes" ? 2 : step;

  return (
    <div className="mx-auto w-full max-w-[600px] px-4 py-8 sm:px-6 lg:px-0">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={handleBack}
          className="flex items-center bg-neutral rounded-full p-1 justify-center text-meristem-grey-900 dark:text-white"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-xl font-medium text-meristem-grey-650 dark:text-white">
          Proof of Address
        </h1>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 rounded-xl bg-meristem-grey-75 dark:bg-dark-500 p-4 mb-4">
        <Info className="size-5 mt-0.5 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
        <p className="text-sm font-light text-meristem-grey-400 dark:text-dark-150">
          Please ensure the address provided matches the document submitted for verification
        </p>
      </div>

      {/* Progress Bar */}
      <FormStepper totalSteps={2} currentStep={currentStep} className="mb-6" />

      {/* Non-Resident Step 1: Country Selection */}
      {residencyStatus !== "yes" && step === 1 && (
        <div className="space-y-5">
          {/* Section Label */}
          <div className="rounded-lg bg-meristem-grey-75 dark:bg-dark-500 px-4 py-3">
            <p className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
              Country Details
            </p>
          </div>

          {/* Residency Status */}
          <div className="space-y-1.5">
            <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
              Residency Status<span className="text-error">*</span>
            </label>
            <Select value={residencyStatus} onValueChange={(v) => {
              setResidencyStatus(v as ResidencyStatus);
              setCountry("");
              setHouseAddress("");
              setState("");
              setCity("");
              setLandmark("");
              setDocumentType("");
              setZipOrPostalCode("");
              setAddressFile(null);
            }}>
              <SelectTrigger className="h-12 w-full border border-neutral-350 dark:border-dark-300 bg-neutral-50 dark:bg-dark-650 text-sm">
                <SelectValue placeholder="Select Residency Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes, I live in Nigeria</SelectItem>
                <SelectItem value="no">No, I do NOT live in Nigeria</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Country Selection (only for non-resident) */}
          {residencyStatus === "no" && (
            <div className="space-y-1.5">
              <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
                Country<span className="text-error">*</span>
              </label>
              <div ref={countryRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  className="flex h-12 w-full items-center justify-between rounded-md border border-neutral-350 dark:border-dark-300 bg-neutral-50 dark:bg-dark-650 px-3 text-sm"
                >
                  <span className={selectedCountry ? "text-meristem-grey-900 dark:text-dark-100" : "text-meristem-grey-300"}>
                    {isLoadingCountries ? "Loading countries..." : selectedCountry ? `${countryCodeToFlag(selectedCountry.codeShort)} ${selectedCountry.name}` : "Select your Country"}
                  </span>
                  <ChevronDown className="size-4 opacity-50" />
                </button>

                {showCountryDropdown && (
                  <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-md border border-neutral-350 dark:border-dark-300 bg-white dark:bg-dark-650 shadow-lg max-h-64 overflow-y-auto">
                    <div className="sticky top-0 bg-white dark:bg-dark-650 p-2 border-b border-neutral-350 dark:border-dark-300">
                      <Input
                        placeholder="Search country..."
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        className="h-9 text-sm"
                      />
                    </div>
                    {filteredCountries.map((c: Country) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCountry(String(c.id));
                          setShowCountryDropdown(false);
                          setCountrySearch("");
                        }}
                        className="flex w-full items-center justify-between px-4 py-3 text-sm hover:bg-meristem-grey-75 dark:hover:bg-dark-400 border-b border-neutral-350/50 dark:border-dark-300/50 last:border-b-0"
                      >
                        <span className="flex items-center gap-2">
                          <span>{countryCodeToFlag(c.codeShort)}</span>
                          <span className="text-meristem-grey-900 dark:text-dark-100">{c.name}</span>
                        </span>
                        <span className="text-meristem-grey-300 dark:text-dark-200 text-xs">{c.codeShort}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Continue Button */}
          <div className="pt-4">
            <Button
              disabled={!isStep1Valid()}
              onClick={handleContinue}
              className="w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-neutral-50 hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:text-neutral-50 disabled:opacity-100 dark:bg-white dark:text-dark-750 dark:hover:bg-white/90 dark:disabled:bg-dark-400 dark:disabled:text-dark-200"
            >
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* Resident: All fields on one page / Non-Resident Step 2: Address Details */}
      {(residencyStatus === "yes" || (residencyStatus === "no" && step === 2)) && (
        <div className="space-y-5">
          {/* Section Label */}
          <div className="rounded-lg bg-meristem-grey-75 dark:bg-dark-500 px-4 py-3">
            <p className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
              Address Details
            </p>
          </div>

          {/* Residency Status (shown for resident page) */}
          {residencyStatus === "yes" && (
            <div className="space-y-1.5">
              <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
                Residency Status<span className="text-error">*</span>
              </label>
              <Select value={residencyStatus} onValueChange={(v) => {
                setResidencyStatus(v as ResidencyStatus);
                setCountry("");
                setHouseAddress("");
                setState("");
                setCity("");
                setLandmark("");
                setDocumentType("");
                setZipOrPostalCode("");
                setAddressFile(null);
                setStep(1);
              }}>
                <SelectTrigger className="h-12 w-full border border-neutral-350 dark:border-dark-300 bg-neutral-50 dark:bg-dark-650 text-sm">
                  <SelectValue placeholder="Select Residency Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes, I live in Nigeria</SelectItem>
                  <SelectItem value="no">No, I do NOT live in Nigeria</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* House Address */}
          <div className="space-y-1.5">
            <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
              House Address<span className="text-error">*</span>
            </label>
            <Input
              value={houseAddress}
              onChange={(e) => setHouseAddress(e.target.value)}
              placeholder="Enter your House Address"
              className="h-12 text-meristem-grey-900 dark:text-dark-100"
            />
          </div>

          {/* State */}
          <div className="space-y-1.5">
            <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
              State<span className="text-error">*</span>
            </label>
            {residencyStatus === "yes" ? (
              <Select value={state} onValueChange={(v) => { setState(v); setCity(""); }}>
                <SelectTrigger className="h-12 w-full border border-neutral-350 dark:border-dark-300 bg-neutral-50 dark:bg-dark-650 text-sm">
                  <SelectValue placeholder={isLoadingStates ? "Loading states..." : "Select your State"} />
                </SelectTrigger>
                <SelectContent>
                  {(statesData?.data ?? []).map((s) => (
                    <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Enter your State"
                className="h-12 text-meristem-grey-900 dark:text-dark-100"
              />
            )}
          </div>

          {/* City */}
          <div className="space-y-1.5">
            <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
              City<span className="text-error">*</span>
            </label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter your City"
              className="h-12 text-meristem-grey-900 dark:text-dark-100"
            />
          </div>

          {/* Landmark */}
          <div className="space-y-1.5">
            <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
              Landmark<span className="text-error">*</span>
            </label>
            <Input
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Enter your nearest Landmark"
              className="h-12 text-meristem-grey-900 dark:text-dark-100"
            />
          </div>

          {/* Non-Resident: ZIP/Postal Code */}
          {residencyStatus === "no" && (
            <div className="space-y-1.5">
              <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
                ZIP/Postal Code<span className="text-error">*</span>
              </label>
              <Input
                value={zipOrPostalCode}
                onChange={(e) => setZipOrPostalCode(e.target.value)}
                placeholder="Enter your ZIP/Postal Code"
                className="h-12 text-meristem-grey-900 dark:text-dark-100"
              />
            </div>
          )}

          {/* Resident: Document Type Dropdown */}
          {residencyStatus === "yes" && (
            <div className="space-y-1.5">
              <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
                Document Type<span className="text-error">*</span>
              </label>
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger className="h-12 w-full border border-neutral-350 dark:border-dark-300 bg-neutral-50 dark:bg-dark-650 text-sm">
                  <SelectValue placeholder="Select Document" />
                </SelectTrigger>
                <SelectContent>
                  {UTILITY_BILL_TYPES.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Non-Resident: Notarized Document label */}
          {residencyStatus === "no" && (
            <div className="space-y-1.5">
              <label className="text-sm font-normal text-meristem-grey-900 dark:text-dark-100">
                Notarized Document<span className="text-error">*</span>
              </label>
            </div>
          )}

          {/* File Upload */}
          <div
            className={cn(
              "relative cursor-pointer rounded-lg border-2 border-dashed border-meristem-grey-175 dark:border-dark-300 p-6 transition-colors hover:border-msbl-green-250 dark:hover:border-dark-green-200",
              addressFile && "border-msbl-green-250 dark:border-dark-green-200"
            )}
            onClick={() => addressFileRef.current?.click()}
          >
            <input
              ref={addressFileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.svg,.pdf"
              className="hidden"
              onChange={(e) => handleFileChange(e, setAddressFile)}
            />
            {addressFile ? (
              <div className="flex items-center justify-between">
                <span className="text-sm text-meristem-grey-600 dark:text-dark-100">
                  {addressFile.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAddressFile(null);
                  }}
                  className="text-meristem-grey-400 hover:text-error"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-center">
                <FolderOpen className="size-8 text-meristem-grey-300 dark:text-dark-200" />
                <p className="text-sm text-meristem-grey-400 dark:text-dark-200">
                  Drag your file(s) to start uploading
                </p>
                <div className="flex items-center gap-3 w-full">
                  <div className="h-px flex-1 bg-meristem-grey-175 dark:bg-dark-300" />
                  <span className="text-xs text-meristem-grey-300 dark:text-dark-200">OR</span>
                  <div className="h-px flex-1 bg-meristem-grey-175 dark:bg-dark-300" />
                </div>
                <button
                  type="button"
                  className="rounded-md border border-msbl-green-250 px-4 py-1.5 text-xs font-medium text-msbl-green-250 dark:border-dark-green-200 dark:text-dark-green-200"
                >
                  Browse files
                </button>
              </div>
            )}
          </div>
          <p className="text-xs text-meristem-grey-300 dark:text-dark-200 -mt-3">
            Only .jpg, .png, .svg, and .pdf files are supported (5MB Max)
          </p>

          {/* Continue/Submit Button */}
          <div className="pt-4">
            <Button
              disabled={
                (residencyStatus === "yes" ? !isStep1Valid() : !isStep2Valid()) || isSubmitting
              }
              onClick={handleContinue}
              className="w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-neutral-50 hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:text-neutral-50 disabled:opacity-100 dark:bg-white dark:text-dark-750 dark:hover:bg-white/90 dark:disabled:bg-dark-400 dark:disabled:text-dark-200"
            >
              {isSubmitting ? <Loader2 className="size-5 animate-spin" /> : "Continue"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
