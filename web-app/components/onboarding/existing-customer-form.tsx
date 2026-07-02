"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { AnimatedFormField } from "@/components/onboarding/animated-form";
import {
  staggerContainer,
  staggerItem,
} from "@/components/onboarding/animation-variants";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { useOnboardingContext } from "@/components/onboarding/onboarding-layout-client";
import { useQueryExistingUser, useExistingSubsidiary } from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, EyeClosed, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const existingCustomerSchema = z.object({
  bvn: z
    .string()
    .length(11, "BVN must be exactly 11 digits")
    .regex(/^\d+$/, "BVN should only contain digits"),
  dataConsent: z.boolean().refine((val) => val === true, {
    message: "You must accept the Data Consent Form to continue",
  }),
});

type ExistingCustomerFormValues = z.infer<typeof existingCustomerSchema>;

export function ExistingCustomerForm() {
  const router = useRouter();
  const urlParams = useMemo(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search);
  }, []);
  const platform = urlParams?.get("platform") ?? null;
  const { setOnboarding, setPasswordFlowType, setTempBvn, setTempSubsidiaryId, setQueryProcessKey } = useAuthStore();
  const { setHideFooter } = useOnboardingContext();

  useLayoutEffect(() => {
    setHideFooter(true);
    return () => setHideFooter(false);
  }, [setHideFooter]);

  const [showBvn, setShowBvn] = useState(false);

  const { mutate: queryExisting, isPending: isQuerying } = useQueryExistingUser();
  const { data: subsidiaryData, isLoading: isLoadingSubsidiaries } = useExistingSubsidiary();

  const subsidiary = subsidiaryData?.data?.find((s) => {
    if (platform === "meritrade") return s.code.toLowerCase().includes("msbl") || s.name.toLowerCase().includes("meritrade") || s.name.toLowerCase().includes("securities");
    if (platform === "wealthbuddy") return s.code.toLowerCase().includes("mwml") || s.name.toLowerCase().includes("wealthbuddy") || s.name.toLowerCase().includes("wealth");
    return false;
  });

  const isPending = isQuerying;

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ExistingCustomerFormValues>({
    resolver: zodResolver(existingCustomerSchema),
    defaultValues: {
      bvn: "",
      dataConsent: false,
    },
  });

  const bvnValue = watch("bvn");
  const dataConsent = watch("dataConsent");

  const handleBvnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setValue("bvn", value);
  };

  const onSubmit = (data: ExistingCustomerFormValues) => {
    if (!subsidiary) {
      toast.error("Unable to determine subsidiary. Please try again.");
      return;
    }

    queryExisting(
      { idNumber: data.bvn, subsidiaryId: String(subsidiary.id) },
      {
        onSuccess: (response) => {
          if (!response.data.success || !response.data.message) {
            toast.error("Verification failed. Please try again.");
            return;
          }

          setOnboarding(true);
          setPasswordFlowType("existing-customer");
          setTempBvn(data.bvn);
          setTempSubsidiaryId(String(subsidiary.id));
          setQueryProcessKey(response.data.message);

          router.push("/verify-identity");
        },
      }
    );
  };

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 lg:px-12 lg:py-8">
      <div className="flex w-full items-center justify-start mb-6">
        <Link
          href="/customer-preference"
          className="flex items-center bg-neutral-800/30 rounded-md py-3 px-4 gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to website
        </Link>
      </div>

      <motion.div
        className="w-full max-w-lg rounded-lg border-meristem-grey-200 bg-white p-6 shadow-lg dark:bg-dark-700 lg:p-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <div className="mb-6 flex justify-end">
            <Image
              src="/svgs/one-meristem-logo.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="hidden dark:block"
              priority
            />
            <Image
              src="/images/meristem-logo-dark.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="dark:hidden"
              priority
            />
          </div>

          <div className="mb-6 space-y-2">
            <h1 className="text-2xl font-medium text-meristem-grey-650 dark:text-dark-50">
              Verify Existing Account
            </h1>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup className="gap-4">
              <AnimatedFormField>
                <Field>
                  <FieldLabel
                    htmlFor="bvn"
                    className="text-meristem-grey-400 dark:text-dark-200 font-light"
                  >
                    BVN<span className="text-error">*</span>
                  </FieldLabel>
                  <FieldContent>
                    <div className="relative">
                      <Input
                        id="bvn"
                        type={showBvn ? "text" : "password"}
                        inputMode="numeric"
                        placeholder="Enter your BVN"
                        aria-invalid={!!errors.bvn}
                        className="pr-10"
                        value={bvnValue}
                        onChange={handleBvnChange}
                        maxLength={11}
                      />
                      <button
                        type="button"
                        onClick={() => setShowBvn(!showBvn)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-meristem-grey-400 hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-meristem-grey-200"
                        aria-label={showBvn ? "Hide BVN" : "Show BVN"}
                      >
                        {showBvn ? <EyeOff className="size-5" /> : <EyeClosed />}
                      </button>
                    </div>
                    <FieldError errors={[errors.bvn]} />
                  </FieldContent>
                </Field>
              </AnimatedFormField>

              <AnimatedFormField>
                <Field>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="dataConsent"
                      checked={dataConsent}
                      onCheckedChange={(checked) =>
                        setValue("dataConsent", checked === true, {
                          shouldValidate: true,
                        })
                      }
                      className="mt-0.5 border-meristem-grey-300 dark:border-meristem-grey-600"
                    />
                    <Label
                      htmlFor="dataConsent"
                      className="inline cursor-pointer text-sm font-light leading-relaxed text-meristem-grey-600 dark:text-meristem-grey-200"
                    >
                      Accept the{" "}
                      <Link
                        href="#"
                        className="inline font-light text-dark-green-200 underline hover:no-underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Data Consent Form
                      </Link>{" "}
                      to continue
                    </Label>
                  </div>
                </Field>
                <FieldError errors={[errors.dataConsent]} />
              </AnimatedFormField>

              <motion.div variants={staggerItem}>
                <Button
                  type="submit"
                  className="mt-2 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
                  disabled={isPending || isLoadingSubsidiaries || !subsidiary || !dataConsent || bvnValue.length !== 11}
                >
                  {isPending ? (
                    <>
                      <Spinner className="size-4" />
                      Verifying...
                    </>
                  ) : (
                    "Continue"
                  )}
                </Button>
              </motion.div>

              <motion.div
                className="text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300"
                variants={staggerItem}
              >
                <p>
                  Already have a Joint Account?{" "}
                  <Link
                    href="/sign-in"
                    className="font-light text-meristem-green hover:underline dark:text-dark-green-200"
                  >
                    Login
                  </Link>
                </p>
              </motion.div>
            </FieldGroup>
          </form>
        </motion.div>
      </motion.div>

      <div className="mt-auto w-full max-w-4xl pt-6">
        <OnboardingFooter variant="overlay" />
      </div>
    </div>
  );
}
