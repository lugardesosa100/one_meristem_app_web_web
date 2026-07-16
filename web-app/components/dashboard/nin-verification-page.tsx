"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import SmileIDComponent from "@/components/smileid";
import { ONBOARDING_DETAILS_KEY, useCurrentSubsidiaryNumericId } from "@/hooks/use-verification-status";
import { useUser } from "@/hooks/use-user";

const ninSchema = z.object({
  nin: z
    .string()
    .length(11, "NIN must be 11 digits long")
    .regex(/^\d{11}$/, "NIN must be exactly 11 digits"),
});

type NinFormValues = z.infer<typeof ninSchema>;

export function NinVerificationPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { user } = useUser();
  const subsidiaryId = useCurrentSubsidiaryNumericId();
  const [confirmedNin, setConfirmedNin] = useState<string | null>(null);

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<NinFormValues>({
    resolver: zodResolver(ninSchema),
    mode: "onChange",
    defaultValues: { nin: "" },
  });

  const ninValue = watch("nin") || "";
  const backLink = pathname?.replace(/\/nin$/, "") ?? "#";

  const handleNinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setValue("nin", value, { shouldValidate: true });
  };

  const onContinue = (data: NinFormValues) => {
    setConfirmedNin(data.nin);
  };

  const handleJobCreated = () => {
    queryClient.invalidateQueries({ queryKey: ONBOARDING_DETAILS_KEY });
    toast.success("NIN submitted for verification", {
      description: "We'll review your details and update your status shortly.",
    });
    router.replace(backLink);
  };

  const handleError = () => {
    setConfirmedNin(null);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-meristem-grey-800 dark:text-dark-50">
            NIN Verification
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            {confirmedNin
              ? "Complete a quick liveness check to confirm your identity."
              : "Submit your national ID for confirmation."}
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
        {!confirmedNin ? (
          <form onSubmit={handleSubmit(onContinue)}>
            <FieldGroup className="gap-6">
              <Field>
                <FieldLabel htmlFor="nin">NIN</FieldLabel>
                <FieldContent>
                  <Input
                    id="nin"
                    inputMode="numeric"
                    placeholder="Enter your 11-digit NIN"
                    maxLength={11}
                    value={ninValue}
                    onChange={handleNinChange}
                    aria-invalid={!!errors.nin}
                  />
                  <FieldError errors={[errors.nin]} />
                </FieldContent>
              </Field>

              <Button type="submit" className="w-full" disabled={!isValid || !subsidiaryId}>
                Continue
              </Button>
            </FieldGroup>
          </form>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setConfirmedNin(null)}
              className="flex items-center gap-2 text-sm font-medium text-meristem-grey-500 hover:text-meristem-grey-800 dark:text-meristem-grey-300 dark:hover:text-dark-50"
            >
              <ArrowLeft className="size-4" />
              Change NIN
            </button>

            <SmileIDComponent
              idNumber={confirmedNin}
              idType="NIN"
              email={user?.email}
              verificationType="NIN_VERIFICATION"
              subsidiaryId={subsidiaryId}
              onJobCreated={handleJobCreated}
              onError={handleError}
            />
          </div>
        )}
      </div>
    </div>
  );
}
