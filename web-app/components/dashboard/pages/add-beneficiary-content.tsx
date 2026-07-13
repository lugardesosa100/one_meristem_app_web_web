"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { motion } from "motion/react";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { cn } from "@/lib/utils";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const RELATIONSHIP_OPTIONS = ["Spouse", "Child", "Parent", "Sibling", "Guardian", "Other"];
const GENDER_OPTIONS = ["Male", "Female"];
const MARITAL_STATUS_OPTIONS = ["Single", "Married", "Divorced", "Widowed"];
const BANK_OPTIONS = [
  "Access Bank",
  "First Bank",
  "GTBank",
  "Sterling Bank",
  "UBA",
  "Zenith Bank",
  "Others",
];

const beneficiarySchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  relationship: z.string().min(1, "Please select a relationship"),
  gender: z.string().min(1, "Please select a gender"),
  email: z.string().email("Enter a valid email address"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  homeAddress: z.string().min(1, "Home address is required"),
  maritalStatus: z.string().min(1, "Please select a marital status"),
  bank: z.string().optional(),
  accountNumber: z.string().min(1, "Account number is required"),
});

type BeneficiaryFormData = z.infer<typeof beneficiarySchema>;

export function AddBeneficiaryContent() {
  const router = useRouter();
  const [dobOpen, setDobOpen] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BeneficiaryFormData>({
    resolver: zodResolver(beneficiarySchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      relationship: "",
      gender: "",
      email: "",
      phoneNumber: "",
      dateOfBirth: "",
      homeAddress: "",
      maritalStatus: "",
      bank: "",
      accountNumber: "",
    },
  });

  const onSubmit = async (data: BeneficiaryFormData) => {
    try {
      console.log("Beneficiary submitted:", data);
      toast.success("Beneficiary added successfully!", {
        description: `${data.firstName} ${data.lastName} has been added as a beneficiary.`,
      });
      router.push("/trustees/beneficiaries");
    } catch {
      toast.error("Failed to add beneficiary", {
        description: "Please try again later.",
      });
    }
  };

  return (
    <motion.div
      className="mx-auto w-full max-w-lg space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Add Beneficiary" fallbackHref="/trustees/beneficiaries" />
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          This helps us process your beneficiary designation correctly
        </p>
      </motion.div>

      <motion.form variants={contentFadeIn} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="First Name" required error={errors.firstName?.message}>
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Enter firstname" className={fieldClassName(!!errors.firstName)} />
              )}
            />
          </FormField>

          <FormField label="Last Name" required error={errors.lastName?.message}>
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Enter lastname" className={fieldClassName(!!errors.lastName)} />
              )}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Relationship" required error={errors.relationship?.message}>
            <Controller
              name="relationship"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={fieldClassName(!!errors.relationship)}>
                    <SelectValue placeholder="Select Your Relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    {RELATIONSHIP_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Gender" required error={errors.gender?.message}>
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={fieldClassName(!!errors.gender)}>
                    <SelectValue placeholder="Select Your Option" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
        </div>

        <FormField label="Email Address" required error={errors.email?.message}>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input {...field} type="email" placeholder="Enter Email Address" className={fieldClassName(!!errors.email)} />
            )}
          />
        </FormField>

        <FormField label="Phone Number" required error={errors.phoneNumber?.message}>
          <Controller
            name="phoneNumber"
            control={control}
            render={({ field }) => (
              <PhoneNumberInput value={field.value} onChange={field.onChange} aria-invalid={!!errors.phoneNumber} />
            )}
          />
        </FormField>

        <FormField label="Date of Birth" required error={errors.dateOfBirth?.message}>
          <Controller
            name="dateOfBirth"
            control={control}
            render={({ field }) => (
              <Popover open={dobOpen} onOpenChange={setDobOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "h-12 w-full justify-between rounded-lg border-meristem-grey-150 bg-white text-left font-normal dark:border-dark-500 dark:bg-dark-700",
                      !field.value && "text-muted-foreground",
                      errors.dateOfBirth && "border-destructive"
                    )}
                  >
                    {field.value ? format(new Date(field.value), "dd/MM/yyyy") : <span>DD/MM/YYYY</span>}
                    <CalendarIcon className="size-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value ? new Date(field.value) : undefined}
                    onSelect={(date) => {
                      field.onChange(date?.toISOString());
                      setDobOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          />
        </FormField>

        <FormField label="Home Address" required error={errors.homeAddress?.message}>
          <Controller
            name="homeAddress"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="Enter Home Address" className={fieldClassName(!!errors.homeAddress)} />
            )}
          />
        </FormField>

        <FormField label="Marital Status" required error={errors.maritalStatus?.message}>
          <Controller
            name="maritalStatus"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className={fieldClassName(!!errors.maritalStatus)}>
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
            )}
          />
        </FormField>

        <FormField label="Bank" error={errors.bank?.message}>
          <Controller
            name="bank"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className={fieldClassName(!!errors.bank)}>
                  <SelectValue placeholder="Select Bank" />
                </SelectTrigger>
                <SelectContent>
                  {BANK_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField label="Account Number" required error={errors.accountNumber?.message}>
          <Controller
            name="accountNumber"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="Enter Account Number" className={fieldClassName(!!errors.accountNumber)} />
            )}
          />
        </FormField>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          {isSubmitting ? "Adding..." : "Proceed"}
        </Button>
      </motion.form>
    </motion.div>
  );
}

function fieldClassName(hasError: boolean) {
  return cn(
    "h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700",
    hasError && "border-destructive"
  );
}

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
        {label}
        {required && <span className="ml-0.5 text-error">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
