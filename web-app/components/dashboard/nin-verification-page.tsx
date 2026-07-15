"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import OneSignal from "react-onesignal";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useValidateNin } from "@/hooks/use-verification-status";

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
  const { mutate: validateNin, isPending } = useValidateNin();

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

  const onSubmit = (data: NinFormValues) => {
    const subId = OneSignal.User?.PushSubscription?.id;
    if (!subId) {
      toast.error("Push subscription ID not available. Please enable notifications and try again.");
      return;
    }

    validateNin(
      { idNumber: data.nin, idType: "NIN_V2", country: "NG", subId },
      {
        onSuccess: (response) => {
          toast.success(response.data.message || "NIN verified successfully");
          router.replace(backLink);
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-meristem-grey-800 dark:text-dark-50">
            NIN Verification
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            Submit your national ID for confirmation.
          </p>
        </div>
        <Link
          href={backLink}
          className="text-sm font-medium text-meristem-grey-500 underline-offset-4 transition hover:text-meristem-grey-800 dark:text-meristem-grey-300 dark:hover:text-dark-50"
        >
          Back
        </Link>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-[32px] border border-meristem-grey-200 bg-white p-6 shadow-sm dark:border-dark-500 dark:bg-dark-800"
      >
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

          <Button type="submit" className="w-full" disabled={isPending || !isValid}>
            {isPending ? (
              <>
                <Spinner className="size-4" />
                Verifying...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
