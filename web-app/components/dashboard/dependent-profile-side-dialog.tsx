"use client";

import { useMemo, useState } from "react";
import { CalendarDays, FileUp } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useCreateDependent } from "@/hooks/use-user";
import type { CreateDependentResponse } from "@/lib/api/user";
import {
  SideDialog,
  SideDialogBody,
  SideDialogContent,
  SideDialogDescription,
  SideDialogFooter,
  SideDialogHeader,
  SideDialogTitle,
} from "@/components/ui/side-dialog";

interface DependentProfileFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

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

const RELATIONSHIPS: Relationship[] = [
  "Child",
  "Cousin",
  "Nephew",
  "Niece",
  "Brother",
  "Sister",
  "Others",
];

const RELATIONSHIP_OPTIONS = RELATIONSHIPS.map((item) => ({
  id: item,
  name: item,
}));

export function DependentProfileFormDialog({
  open,
  onOpenChange,
  onCreated,
}: DependentProfileFormDialogProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const { mutate: createDependent, isPending } = useCreateDependent();

  const isFormValid = useMemo(() => {
    return Boolean(
      form.firstName.trim() &&
      form.lastName.trim() &&
      form.relationship &&
      form.dateOfBirth &&
      form.nin.trim().length === 11,
    );
  }, [form]);

  const resetAndClose = () => {
    setForm(INITIAL_FORM_STATE);
    onOpenChange(false);
  };

  const handleSubmit = () => {
    if (!isFormValid || !form.dateOfBirth) return;

    const relationship = form.relationship.toUpperCase();

    createDependent(
      {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        middleName: form.middleName.trim() || undefined,
        dob: format(form.dateOfBirth, "dd-MM-yyyy"),
        relationship,
        nin: form.nin.trim(),
      },
      {
        onSuccess: (response: CreateDependentResponse) => {
          toast.success(response.message || "Dependent profile captured.");
          onCreated?.();
          resetAndClose();
        },
        onError: (error) => {
          toast.error(error.message || "Failed to create dependent profile.");
        },
      },
    );
  };

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent side="right" className="sm:max-w-[500px]">
        <SideDialogHeader>
          <SideDialogTitle>Create Dependent Profile</SideDialogTitle>
          <SideDialogDescription>
            Set up a profile to manage investments for someone under your care.
          </SideDialogDescription>
        </SideDialogHeader>

        <SideDialogBody>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                First Name<span className="text-error">*</span>
              </label>
              <Input
                value={form.firstName}
                onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                placeholder="Enter First Name"
                className="h-11 text-meristem-grey-425"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                Middle Name
              </label>
              <Input
                value={form.middleName}
                onChange={(e) => setForm((prev) => ({ ...prev, middleName: e.target.value }))}
                placeholder="Enter Middle Name"
                className="h-11 text-meristem-grey-425"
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
                className="h-11 text-meristem-grey-425"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                Relationship<span className="text-error">*</span>
              </label>
              <FormSelect
                value={form.relationship}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, relationship: value as Relationship }))
                }
                options={RELATIONSHIP_OPTIONS}
                placeholder="Select Option"
                className="h-11 w-full border-neutral-350 bg-neutral-50 text-meristem-grey-425 dark:border-dark-300 dark:bg-dark-650 dark:text-dark-100"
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
                      "h-11 w-full justify-between rounded-md border-neutral-350 bg-neutral-50 px-3 font-normal text-sm text-meristem-grey-500 hover:bg-neutral-50 dark:border-dark-300 dark:bg-dark-650 dark:text-dark-100 dark:hover:bg-dark-650",
                      !form.dateOfBirth && "text-meristem-grey-300 dark:text-meristem-grey-300",
                    )}
                  >
                    {form.dateOfBirth ? format(form.dateOfBirth, "dd/MM/yyyy") : "dd/mm/yyyy"}
                    <CalendarDays className="size-4 text-meristem-grey-300" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-300 dark:bg-dark-500" align="start">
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
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, nin: e.target.value.replace(/\D/g, "").slice(0, 11) }))
                }
                placeholder="Enter your NIN"
                inputMode="numeric"
                className="h-11 text-meristem-grey-425"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Document Upload</label>
              <label className="flex h-11 w-full cursor-pointer items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 text-sm text-meristem-grey-400 dark:border-dark-300 dark:bg-dark-650 dark:text-dark-200">
                <span className="truncate pr-3">
                  {form.document?.name || "Choose file"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf8f2] px-2 py-0.5 text-xs text-[#15803d]">
                  <FileUp className="size-3" />
                  Upload
                </span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, document: e.target.files?.[0] ?? null }))
                  }
                />
              </label>
              <p className="text-[10px] text-meristem-green dark:text-dark-100">
                Only .jpg, .png, .jpeg and .pdf files are supported.
              </p>
            </div>
          </div>
        </SideDialogBody>

        <SideDialogFooter>
          <Button
            type="button"
            className="h-11 w-full rounded-xl text-white hover:bg-[#166534] disabled:cursor-not-allowed disabled:bg-meristem-grey-175"
            disabled={!isFormValid || isPending}
            onClick={handleSubmit}
          >
            {isPending ? "Creating..." : "Continue"}
          </Button>
        </SideDialogFooter>
      </SideDialogContent>
    </SideDialog>
  );
}