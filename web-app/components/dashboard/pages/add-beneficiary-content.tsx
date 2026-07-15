"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { cn } from "@/lib/utils";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import { useAddBeneficiary } from "@/hooks/use-will";

const RELATIONSHIP_OPTIONS = ["Spouse", "Child", "Parent", "Sibling", "Guardian", "Friend", "Other"];

const beneficiarySchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  relationship: z.string().min(1, "Please select a relationship"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().min(1, "Address is required"),
  valuesPercentage: z.string().optional(),
  gift: z.string().optional(),
});

type BeneficiaryFormData = z.infer<typeof beneficiarySchema>;

export function AddBeneficiaryContent() {
  const router = useRouter();
  const { mutate: addBeneficiary, isPending: isSubmitting } = useAddBeneficiary();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BeneficiaryFormData>({
    resolver: zodResolver(beneficiarySchema),
    defaultValues: {
      fullName: "",
      relationship: "",
      email: "",
      phone: "",
      address: "",
      valuesPercentage: "",
      gift: "",
    },
  });

  const onSubmit = (data: BeneficiaryFormData) => {
    addBeneficiary(
      {
        fullName: data.fullName,
        relationship: data.relationship,
        email: data.email,
        phone: data.phone,
        address: data.address,
        valuesPercentage: data.valuesPercentage ?? "",
        gift: data.gift ?? "",
      },
      {
        onSuccess: () => router.push("/trustees/beneficiaries"),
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
        <PageBackHeader title="Add Beneficiary" fallbackHref="/trustees/beneficiaries" />
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          This helps us process your beneficiary designation correctly
        </p>
      </motion.div>

      <motion.form variants={contentFadeIn} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField label="Full Name" required error={errors.fullName?.message}>
          <Controller
            name="fullName"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="Enter Full Name" className={fieldClassName(!!errors.fullName)} />
            )}
          />
        </FormField>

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

        <FormField label="Email Address" required error={errors.email?.message}>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input {...field} type="email" placeholder="Enter Email Address" className={fieldClassName(!!errors.email)} />
            )}
          />
        </FormField>

        <FormField label="Phone Number" required error={errors.phone?.message}>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneNumberInput value={field.value} onChange={field.onChange} aria-invalid={!!errors.phone} />
            )}
          />
        </FormField>

        <FormField label="Address" required error={errors.address?.message}>
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="Enter Home Address" className={fieldClassName(!!errors.address)} />
            )}
          />
        </FormField>

        <FormField label="Value / Percentage (Optional)" error={errors.valuesPercentage?.message}>
          <Controller
            name="valuesPercentage"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="e.g. 25%" className={fieldClassName(!!errors.valuesPercentage)} />
            )}
          />
        </FormField>

        <FormField label="Specific Gift (Optional)" error={errors.gift?.message}>
          <Controller
            name="gift"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="e.g. Family car" className={fieldClassName(!!errors.gift)} />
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
