"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useMaritalStatus } from "@/hooks/use-marital-status";
import type { Country } from "@/lib/api/auth";
import type { SpouseData, CreateSpousePayload } from "@/lib/api/user";
import {
  MARITAL_STATUS_OPTIONS,
  SPOUSE_TITLE_OPTIONS,
  buildCreateSpousePayload,
  toUiMaritalStatusFromCode,
  toUiSpouseTitle,
} from "@/lib/marital-status-form";

interface MaritalStatusForm {
  status: string;
  title: string;
  fullName: string;
  email: string;
  nationalityId: string;
  phoneNumber: string;
}

const EMPTY_SPOUSE_FIELDS = { title: "", fullName: "", email: "", nationalityId: "", phoneNumber: "" };

export function MaritalStatusPageContent() {
  const pathname = usePathname();
  const backLink = pathname?.replace(/\/marital-status$/, "") ?? "#";
  const [formKey, setFormKey] = useState(0);

  const {
    profileMaritalStatus,
    hasMaritalStatus,
    isMarriedOnProfile,
    spouse,
    isLoading,
    countries,
    saveMaritalStatus,
    isSaving,
  } = useMaritalStatus();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="flex justify-center py-16">
          <Spinner className="size-6" />
        </div>
      </div>
    );
  }

  const handleSave = async (payload: CreateSpousePayload) => {
    await saveMaritalStatus(payload);
    // Remounts the view below with a fresh key, forcing its lazy-initialized form state to
    // re-read from the (now-invalidated-and-refetched) profile/spouse data, and resets it
    // back to view mode — without needing an effect to sync state after the save resolves.
    setFormKey((key) => key + 1);
  };

  return (
    <MaritalStatusView
      key={formKey}
      backLink={backLink}
      profileMaritalStatus={profileMaritalStatus}
      hasMaritalStatus={hasMaritalStatus}
      isMarriedOnProfile={isMarriedOnProfile}
      spouse={spouse}
      countries={countries}
      isSaving={isSaving}
      onSave={handleSave}
    />
  );
}

interface MaritalStatusViewProps {
  backLink: string;
  profileMaritalStatus: number | undefined;
  hasMaritalStatus: boolean;
  isMarriedOnProfile: boolean;
  spouse: SpouseData | null;
  countries: Country[];
  isSaving: boolean;
  onSave: (payload: CreateSpousePayload) => Promise<void>;
}

function MaritalStatusView({
  backLink,
  profileMaritalStatus,
  hasMaritalStatus,
  isMarriedOnProfile,
  spouse,
  countries,
  isSaving,
  onSave,
}: MaritalStatusViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<MaritalStatusForm>(() => ({
    status: toUiMaritalStatusFromCode(profileMaritalStatus) ?? "",
    title: toUiSpouseTitle(spouse?.title) ?? "",
    fullName: spouse?.fullName ?? "",
    email: spouse?.email ?? "",
    nationalityId: spouse?.nationalityId != null ? String(spouse.nationalityId) : "",
    phoneNumber: spouse?.phoneNumber ?? "",
  }));

  const isFormMode = !hasMaritalStatus || isEditing;
  const isMarried = form.status === "Married";

  const countryOptions = useMemo(() => countries.map((c) => ({ id: c.id, name: c.name })), [countries]);
  const selectedCountryName = countries.find((c) => String(c.id) === form.nationalityId)?.name ?? "";

  const hasTwoNameParts = form.fullName.trim().split(/\s+/).filter(Boolean).length >= 2;
  const canSubmit =
    form.status.trim().length > 0 &&
    (!isMarried ||
      (form.title.trim().length > 0 &&
        hasTwoNameParts &&
        form.email.trim().length > 0 &&
        form.nationalityId.trim().length > 0 &&
        form.phoneNumber.trim().length > 0));

  const handleStatusChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      status: value,
      // Clear any spouse fields immediately when moving away from Married.
      ...(value !== "Married" ? EMPTY_SPOUSE_FIELDS : {}),
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    try {
      const payload = buildCreateSpousePayload(form);
      await onSave(payload);
      toast.success("Marital status saved successfully.");
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-meristem-grey-800 dark:text-dark-50">
            Marital Status
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            {isFormMode
              ? "Tell us your marital status, and your spouse's details if married."
              : "Your marital status on file."}
          </p>
        </div>
        <Link
          href={backLink}
          className="text-sm font-medium text-meristem-grey-500 underline-offset-4 transition hover:text-meristem-grey-800 dark:text-meristem-grey-300 dark:hover:text-dark-50"
        >
          Back
        </Link>
      </div>

      <div className="rounded-[32px] border border-meristem-grey-200 bg-white p-6 shadow-sm dark:border-dark-500 dark:bg-dark-800">
        {!isFormMode ? (
          <div className="space-y-5">
            <ReadOnlyField label="Marital Status" value={toUiMaritalStatusFromCode(profileMaritalStatus) ?? "—"} />
            {isMarriedOnProfile && (
              <>
                <ReadOnlyField label="Spouse Title" value={toUiSpouseTitle(spouse?.title) ?? "—"} />
                <ReadOnlyField label="Spouse Full Name" value={spouse?.fullName || "—"} />
                <ReadOnlyField label="Spouse Email" value={spouse?.email || "—"} />
                <ReadOnlyField
                  label="Spouse Nationality"
                  value={countries.find((c) => c.id === spouse?.nationalityId)?.name ?? "—"}
                />
                <ReadOnlyField label="Spouse Phone Number" value={spouse?.phoneNumber || "—"} />
              </>
            )}
            <Button type="button" className="w-full" onClick={() => setIsEditing(true)}>
              Edit Details
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <FieldGroup className="gap-6">
              <Field>
                <FieldLabel htmlFor="status">Marital Status</FieldLabel>
                <FieldContent>
                  <Select value={form.status} onValueChange={handleStatusChange}>
                    <SelectTrigger id="status" className="!h-12 w-full">
                      <SelectValue placeholder="Select Marital Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {MARITAL_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldContent>
              </Field>

              {isMarried && (
                <>
                  <Field>
                    <FieldLabel htmlFor="title">Spouse Title</FieldLabel>
                    <FieldContent>
                      <Select value={form.title} onValueChange={(v) => setForm((prev) => ({ ...prev, title: v }))}>
                        <SelectTrigger id="title" className="!h-12 w-full">
                          <SelectValue placeholder="Select Title" />
                        </SelectTrigger>
                        <SelectContent>
                          {SPOUSE_TITLE_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="fullName">Spouse Full Name</FieldLabel>
                    <FieldContent>
                      <Input
                        id="fullName"
                        placeholder="Enter spouse's full name"
                        value={form.fullName}
                        onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="email">Spouse Email Address</FieldLabel>
                    <FieldContent>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter spouse's email address"
                        value={form.email}
                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="nationalityId">Spouse Nationality</FieldLabel>
                    <FieldContent>
                      <SearchableSelect
                        value={selectedCountryName}
                        onValueChange={(name) => {
                          const country = countries.find((c) => c.name === name);
                          setForm((prev) => ({ ...prev, nationalityId: country ? String(country.id) : "" }));
                        }}
                        options={countryOptions}
                        placeholder="Select Nationality"
                        searchPlaceholder="Search countries..."
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="phoneNumber">Spouse Phone Number</FieldLabel>
                    <FieldContent>
                      <PhoneNumberInput
                        id="phoneNumber"
                        value={form.phoneNumber}
                        onChange={(value) => setForm((prev) => ({ ...prev, phoneNumber: value }))}
                      />
                    </FieldContent>
                  </Field>
                </>
              )}

              <Button type="submit" className="w-full" disabled={!canSubmit || isSaving}>
                {isSaving ? (
                  <>
                    <Spinner className="size-4" />
                    Saving...
                  </>
                ) : hasMaritalStatus ? (
                  "Apply Changes"
                ) : (
                  "Save Details"
                )}
              </Button>
            </FieldGroup>
          </form>
        )}
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-light text-meristem-grey-425 dark:text-meristem-grey-300">{label}</p>
      <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</p>
    </div>
  );
}
