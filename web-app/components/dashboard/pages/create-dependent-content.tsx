"use client";

import { useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { CalendarDays, FileUp } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { cn } from "@/lib/utils";
import { useCreateDependent } from "@/hooks/use-user";
import type { CreateDependentResponse } from "@/lib/api/user";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

type Relationship = "Child" | "Cousin" | "Nephew" | "Niece" | "Brother" | "Sister" | "Others";

interface FormState {
  firstName: string;
  middleName: string;
  lastName: string;
  relationship: Relationship | "";
  dateOfBirth: Date | undefined;
  nin: string;
  document: File | null;
}

const INITIAL_FORM_STATE: FormState = {
  firstName: "",
  middleName: "",
  lastName: "",
  relationship: "",
  dateOfBirth: undefined,
  nin: "",
  document: null,
};

const RELATIONSHIP_OPTIONS = (["Child", "Cousin", "Nephew", "Niece", "Brother", "Sister", "Others"] as Relationship[]).map(
  (item) => ({ id: item, name: item })
);

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

export function CreateDependentContent() {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const { mutate: createDependent, isPending } = useCreateDependent();

  const isFormValid = useMemo(
    () =>
      Boolean(
        form.firstName.trim() &&
          form.lastName.trim() &&
          form.relationship &&
          form.dateOfBirth &&
          form.nin.trim().length === 11
      ),
    [form]
  );

  const handleSubmit = () => {
    if (!isFormValid || !form.dateOfBirth) return;

    createDependent(
      {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        middleName: form.middleName.trim() || undefined,
        dob: format(form.dateOfBirth, "dd-MM-yyyy"),
        relationship: form.relationship.toUpperCase(),
        nin: form.nin.trim(),
      },
      {
        onSuccess: (response: CreateDependentResponse) => {
          toast.success(response.message || "Dependent profile captured.");
          router.push(`${prefix}/settings`);
        },
        onError: (error) => {
          toast.error(error.message || "Failed to create dependent profile.");
        },
      }
    );
  };

  return (
    <motion.div
      className="mx-auto w-full max-w-lg space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Create Dependent Account" fallbackHref={`${prefix}/settings`} />
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Create and manage an account on behalf of a dependent. Ideal for children, siblings, or anyone you support
          financially.
        </p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
            First Name<span className="text-error">*</span>
          </label>
          <Input
            value={form.firstName}
            onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
            placeholder="Enter First Name"
            className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Middle Name</label>
          <Input
            value={form.middleName}
            onChange={(e) => setForm((prev) => ({ ...prev, middleName: e.target.value }))}
            placeholder="Enter Middle Name"
            className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
            Last Name<span className="text-error">*</span>
          </label>
          <Input
            value={form.lastName}
            onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
            placeholder="Enter Last Name"
            className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
            Relationship to you<span className="text-error">*</span>
          </label>
          <FormSelect
            value={form.relationship}
            onValueChange={(value) => setForm((prev) => ({ ...prev, relationship: value as Relationship }))}
            options={RELATIONSHIP_OPTIONS}
            placeholder="Select option"
            className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
            Date of Birth<span className="text-error">*</span>
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-12 w-full justify-between rounded-lg border-meristem-grey-150 bg-white px-3 text-sm font-normal dark:border-dark-500 dark:bg-dark-700",
                  !form.dateOfBirth && "text-meristem-grey-300"
                )}
              >
                {form.dateOfBirth ? format(form.dateOfBirth, "dd/MM/yyyy") : "DD/MM/YYYY"}
                <CalendarDays className="size-4 text-meristem-grey-300" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-500" align="start">
              <Calendar
                mode="single"
                selected={form.dateOfBirth}
                onSelect={(date) => setForm((prev) => ({ ...prev, dateOfBirth: date }))}
                disabled={(date) => date > new Date()}
                captionLayout="dropdown"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
            NIN<span className="text-error">*</span>
          </label>
          <Input
            value={form.nin}
            onChange={(e) => setForm((prev) => ({ ...prev, nin: e.target.value.replace(/\D/g, "").slice(0, 11) }))}
            placeholder="Enter dependent's NIN"
            inputMode="numeric"
            className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Document Upload (Optional)</label>
          <label className="flex h-12 w-full cursor-pointer items-center justify-between rounded-lg border border-meristem-grey-150 bg-white px-3 text-sm text-meristem-grey-400 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-200">
            <span className="truncate pr-3">{form.document?.name || "Choose file"}</span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-msbl-green-25 px-2 py-0.5 text-xs text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green">
              <FileUp className="size-3" />
              Upload
            </span>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              className="hidden"
              onChange={(e) => setForm((prev) => ({ ...prev, document: e.target.files?.[0] ?? null }))}
            />
          </label>
        </div>

        <Button
          type="button"
          disabled={!isFormValid || isPending}
          onClick={handleSubmit}
          className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          {isPending ? "Creating..." : "Continue"}
        </Button>
      </motion.div>
    </motion.div>
  );
}
