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
import { FormStepper } from "@/components/ui/form-stepper";
import { FormTabs } from "@/components/ui/form-tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormSelect } from "@/components/ui/form-select";
import { Spinner } from "@/components/ui/spinner";
import { FormPanel } from "@/components/onboarding/form-panel";
import { AnimatedFormField } from "@/components/onboarding/animated-form";
import { staggerContainer, staggerItem } from "@/components/onboarding/animation-variants";
import { useSourceOfIncome, useOccupations, useJointAccount, useSendOtp, useBvnQuery, useCheckEmailOrPhoneExist } from "@/hooks/use-auth";
import { OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeClosed, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";

const TABS = ["Primary Holder", "Secondary Holder"] as const;
const TOTAL_STEPS = 2;

const holderSchema = z.object({
  bvn: z
    .string()
    .length(11, "BVN must be exactly 11 digits")
    .regex(/^\d+$/, "BVN should only contain digits"),
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters"),
  middleName: z.string().optional(),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[+0-9]+$/, "Phone number should only contain digits and +"),
  sourceOfIncome: z.string().min(1, "Source of income is required"),
  occupation: z.string().min(1, "Occupation is required"),
  employerName: z.string().min(1, "Employer name is required"),
  referralCode: z.string().optional(),
});

const mandateSchema = z.object({
  mandate: z.string().min(1, "Please select a mandate"),
  indemnityAccepted: z.boolean().refine((val) => val === true, {
    message: "You must accept the indemnity clause",
  }),
});

type HolderFormValues = z.infer<typeof holderSchema>;
type MandateFormValues = z.infer<typeof mandateSchema>;

interface HolderData {
  bvn: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  sourceOfIncome: string;
  occupation: string;
  employerName: string;
  referralCode?: string | undefined;
}

function HolderForm({
  onComplete,
  defaultValues,
  isPrimary,
}: {
  onComplete: (data: HolderData) => void;
  defaultValues?: Partial<HolderData>;
  isPrimary: boolean;
}) {
  const router = useRouter();
  const { data: sourceOfIncomeData, isLoading: isSourceOfIncomeLoading } = useSourceOfIncome();
  const { data: occupationsData, isLoading: isOccupationsLoading } = useOccupations();
  const { mutate: queryBvn, isPending: isQueryingBvn } = useBvnQuery();
  const { mutate: checkExist, isPending: isCheckingExist } = useCheckEmailOrPhoneExist();
  const [showBvn, setShowBvn] = useState(false);

  const smileIdData = useAuthStore((state) => isPrimary ? state.smileIdData : state.secondarySmileIdData);
  const tempBvn = useAuthStore((state) => state.tempBvn);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const tempPhone = useAuthStore((state) => state.tempPhone);
  const smileIdCompleted = useAuthStore((state) => state.smileIdCompleted);
  const jointHolderType = useAuthStore((state) => state.jointHolderType);
  const setTempBvn = useAuthStore((state) => state.setTempBvn);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setTempPhone = useAuthStore((state) => state.setTempPhone);
  const setJointHolderType = useAuthStore((state) => state.setJointHolderType);
  const setPasswordFlowType = useAuthStore((state) => state.setPasswordFlowType);
  const setSmileIdData = useAuthStore((state) => state.setSmileIdData);
  const setSecondarySmileIdData = useAuthStore((state) => state.setSecondarySmileIdData);
  const setSmileIdCompleted = useAuthStore((state) => state.setSmileIdCompleted);
  const setJointSecondaryProcessKey = useAuthStore((state) => state.setJointSecondaryProcessKey);

  const smileIdJustCompleted =
    isPrimary
    && smileIdCompleted
    && jointHolderType === "primary"
    && !!tempBvn
    && !!tempEmail
    && !!tempPhone;

  const [bvnVerified, setBvnVerified] = useState(
    !!defaultValues?.firstName || !!smileIdData || smileIdJustCompleted
  );

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    getValues,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<HolderFormValues>({
    resolver: zodResolver(holderSchema),
    defaultValues: {
      bvn: defaultValues?.bvn || (jointHolderType === (isPrimary ? "primary" : "secondary") ? tempBvn : null) || "",
      firstName: defaultValues?.firstName || smileIdData?.firstName || "",
      middleName: defaultValues?.middleName || smileIdData?.middleName || "",
      lastName: defaultValues?.lastName || smileIdData?.lastName || "",
      email:
        defaultValues?.email
        || (isPrimary && jointHolderType === "primary" ? tempEmail : null)
        || smileIdData?.email
        || "",
      phoneNumber:
        defaultValues?.phoneNumber
        || (isPrimary && jointHolderType === "primary" ? tempPhone : null)
        || smileIdData?.phoneNumber
        || "",
      sourceOfIncome: defaultValues?.sourceOfIncome || "",
      occupation: defaultValues?.occupation || "",
      employerName: defaultValues?.employerName || "",
      referralCode: defaultValues?.referralCode ? defaultValues.referralCode : undefined,
    },
  });

  const bvnValue = watch("bvn");
  const emailValue = watch("email");
  const phoneNumberValue = watch("phoneNumber");
  const sourceOfIncomeValue = watch("sourceOfIncome");
  const occupationValue = watch("occupation");

  const sourceOfIncomeOptions = sourceOfIncomeData?.data.sourceOfIncome ?? [];
  const occupationsOptions = occupationsData?.data.occupations ?? [];

  // Clear smileIdData from store after consuming it
  useEffect(() => {
    if (smileIdData) {
      if (isPrimary) {
        setSmileIdData(null);
      } else {
        setSecondarySmileIdData(null);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (smileIdJustCompleted) {
      setSmileIdCompleted(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isPrimary || !bvnVerified) {
      return;
    }

    if (smileIdData?.firstName || smileIdData?.lastName) {
      setValue("firstName", smileIdData.firstName || "");
      setValue("middleName", smileIdData.middleName || "");
      setValue("lastName", smileIdData.lastName || "");
      return;
    }

    if (!smileIdJustCompleted || !tempBvn) {
      return;
    }

    const firstName = getValues("firstName");
    const lastName = getValues("lastName");

    if (firstName || lastName) {
      return;
    }

    queryBvn(
      { idNumber: tempBvn, idType: "BVN", country: "NG" },
      {
        onSuccess: (response) => {
          setValue("firstName", response.data.firstName || "");
          setValue("middleName", response.data.middleName || "");
          setValue("lastName", response.data.lastName || "");
        },
      }
    );
  }, [
    bvnVerified,
    getValues,
    isPrimary,
    queryBvn,
    setValue,
    smileIdData,
    smileIdJustCompleted,
    tempBvn,
  ]);

  const handleBvnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setValue("bvn", value);
    if (value.length !== 11) {
      setBvnVerified(false);
    }

    if (isPrimary) {
      setValue("firstName", "");
      setValue("middleName", "");
      setValue("lastName", "");
    } else {
      setJointSecondaryProcessKey(null);
    }
  };

  const handleVerifyBvn = async () => {
    if (bvnValue?.length === 11) {
      if (isPrimary) {
        const isValid = await trigger(["bvn", "email", "phoneNumber"]);
        if (!isValid) {
          return;
        }

        const email = getValues("email");
        const phoneNumber = getValues("phoneNumber");

        checkExist(
          { email, phoneNumber, bvn: bvnValue, accountType: "JOINT" },
          {
            onSuccess: (existResponse) => {
              const { emailExist, phoneNumberExist, bvnExist } = existResponse.data;
              let hasConflict = false;

              if (emailExist) {
                setError("email", { message: "This email address is already registered." });
                hasConflict = true;
              }
              if (phoneNumberExist) {
                setError("phoneNumber", { message: "This phone number is already registered." });
                hasConflict = true;
              }
              if (bvnExist) {
                setError("bvn", { message: "This BVN is already registered." });
                hasConflict = true;
              }

              if (hasConflict) return;

              queryBvn(
                { idNumber: bvnValue, idType: "BVN", country: "NG" },
                {
                  onSuccess: (response) => {
                    const { firstName, middleName, lastName } = response.data;

                    setSmileIdData({
                      firstName,
                      middleName: middleName || "",
                      lastName,
                      email,
                      phoneNumber,
                    });
                    setTempBvn(bvnValue);
                    setTempEmail(email);
                    setTempPhone(phoneNumber);
                    setJointHolderType("primary");
                    setPasswordFlowType("joint-account");
                    router.push("/verify-identity");
                  },
                }
              );
            },
          }
        );
      } else {
        queryBvn(
          { idNumber: bvnValue, idType: "BVN", country: "NG" },
          {
            onSuccess: (response) => {
              const { firstName, middleName, lastName, key } = response.data;
              setValue("firstName", firstName);
              setValue("middleName", middleName || "");
              setValue("lastName", lastName);
              setJointSecondaryProcessKey(key);
              setBvnVerified(true);
            },
          }
        );
      }
    }
  };

  const handleFormSubmit = (data: HolderFormValues) => {
    if (isPrimary) {
      onComplete(data);
      return;
    }

    checkExist(
      { email: data.email, phoneNumber: data.phoneNumber, bvn: data.bvn, accountType: "JOINT" },
      {
        onSuccess: (existResponse) => {
          const { emailExist, phoneNumberExist, bvnExist } = existResponse.data;
          let hasConflict = false;

          if (emailExist) {
            setError("email", { message: "This email address is already registered." });
            hasConflict = true;
          }
          if (phoneNumberExist) {
            setError("phoneNumber", { message: "This phone number is already registered." });
            hasConflict = true;
          }
          if (bvnExist) {
            setError("bvn", { message: "This BVN is already registered." });
            hasConflict = true;
          }

          if (hasConflict) return;

          onComplete(data);
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <FieldGroup className="gap-4">
        <AnimatedFormField>
          <Field>
            <FieldLabel htmlFor="bvn" className="text-meristem-grey-400 gap-1 dark:text-dark-200 font-light">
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

        {isPrimary && (
          <>
            <AnimatedFormField>
              <Field>
                <FieldLabel htmlFor="email" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                  Email Address<span className="text-error">*</span>
                </FieldLabel>
                <FieldContent>
                  <Input
                    id="email"
                    type="email"
                    placeholder="e.g johndoe@yopmail.com"
                    aria-invalid={!!errors.email}
                    {...register("email")}
                  />
                  <FieldError errors={[errors.email]} />
                </FieldContent>
              </Field>
            </AnimatedFormField>

            <AnimatedFormField>
              <Field>
                <FieldLabel htmlFor="phoneNumber" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                  Phone Number<span className="text-error">*</span>
                </FieldLabel>
                <FieldContent>
                  <Controller
                    name="phoneNumber"
                    control={control}
                    render={({ field }) => (
                      <PhoneNumberInput
                        id="phoneNumber"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        aria-invalid={!!errors.phoneNumber}
                      />
                    )}
                  />
                  <FieldError errors={[errors.phoneNumber]} />
                </FieldContent>
              </Field>
            </AnimatedFormField>
          </>
        )}

        <AnimatePresence>
          {bvnVerified && (
            <>
              {isPrimary ? (
                <div className="hidden">
                  <Input type="hidden" {...register("firstName")} />
                  <Input type="hidden" {...register("middleName")} />
                  <Input type="hidden" {...register("lastName")} />
                </div>
              ) : (
                <>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Field>
                      <FieldLabel htmlFor="firstName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                        First Name
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id="firstName"
                          type="text"
                          placeholder="First Name"
                          readOnly
                          className="read-only:opacity-70"
                          {...register("firstName")}
                        />
                        <FieldError errors={[errors.firstName]} />
                      </FieldContent>
                    </Field>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 }}
                  >
                    <Field>
                      <FieldLabel htmlFor="middleName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                        Middle Name
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id="middleName"
                          type="text"
                          placeholder="Middle Name"
                          readOnly
                          className="read-only:opacity-70"
                          {...register("middleName")}
                        />
                      </FieldContent>
                    </Field>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                  >
                    <Field>
                      <FieldLabel htmlFor="lastName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                        Last Name
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id="lastName"
                          type="text"
                          placeholder="Last Name"
                          readOnly
                          className="read-only:opacity-70"
                          {...register("lastName")}
                        />
                        <FieldError errors={[errors.lastName]} />
                      </FieldContent>
                    </Field>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, delay: 0.15 }}
                  >
                    <Field>
                      <FieldLabel htmlFor="email" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                        Email Address<span className="text-error">*</span>
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id="email"
                          type="email"
                          placeholder="e.g johndoe@yopmail.com"
                          aria-invalid={!!errors.email}
                          {...register("email")}
                        />
                        <FieldError errors={[errors.email]} />
                      </FieldContent>
                    </Field>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <Field>
                      <FieldLabel htmlFor="phoneNumber" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                        Phone Number<span className="text-error">*</span>
                      </FieldLabel>
                      <FieldContent>
                        <Controller
                          name="phoneNumber"
                          control={control}
                          render={({ field }) => (
                            <PhoneNumberInput
                              id="phoneNumber"
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              aria-invalid={!!errors.phoneNumber}
                            />
                          )}
                        />
                        <FieldError errors={[errors.phoneNumber]} />
                      </FieldContent>
                    </Field>
                  </motion.div>
                </>
              )}

              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, delay: 0.25 }}
              >
                <Field>
                  <FieldLabel htmlFor="sourceOfIncome" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Source of Income<span className="text-error">*</span>
                  </FieldLabel>
                  <FieldContent>
                    <FormSelect
                      value={sourceOfIncomeValue}
                      onValueChange={(val) => setValue("sourceOfIncome", val)}
                      options={sourceOfIncomeOptions}
                      placeholder="Select source of income"
                      isLoading={isSourceOfIncomeLoading}
                      aria-invalid={!!errors.sourceOfIncome}
                    />
                    <FieldError errors={[errors.sourceOfIncome]} />
                  </FieldContent>
                </Field>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                <Field>
                  <FieldLabel htmlFor="occupation" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Occupation<span className="text-error">*</span>
                  </FieldLabel>
                  <FieldContent>
                    <FormSelect
                      value={occupationValue}
                      onValueChange={(val) => setValue("occupation", val)}
                      options={occupationsOptions}
                      placeholder="Select occupation"
                      isLoading={isOccupationsLoading}
                      aria-invalid={!!errors.occupation}
                    />
                    <FieldError errors={[errors.occupation]} />
                  </FieldContent>
                </Field>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, delay: 0.35 }}
              >
                <Field>
                  <FieldLabel htmlFor="employerName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Employer Name<span className="text-error">*</span>
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="employerName"
                      type="text"
                      placeholder="Enter employer name"
                      aria-invalid={!!errors.employerName}
                      {...register("employerName")}
                    />
                    <FieldError errors={[errors.employerName]} />
                  </FieldContent>
                </Field>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <Field>
                  <FieldLabel htmlFor="referralCode" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Referral Code{" "}
                    <span className="font-normal text-meristem-grey-300">(Optional)</span>
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="referralCode"
                      type="text"
                      placeholder="Enter Referral Code"
                      {...register("referralCode")}
                    />
                  </FieldContent>
                </Field>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <motion.div variants={staggerItem}>
          <Button
            type={bvnVerified ? "submit" : "button"}
            onClick={!bvnVerified ? handleVerifyBvn : undefined}
            className="mt-2 h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:opacity-100 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350"
            disabled={
              !bvnVerified
                ? (bvnValue?.length !== 11 || isQueryingBvn || isCheckingExist || (isPrimary && (!emailValue || !phoneNumberValue)))
                : isCheckingExist
            }
          >
            {isQueryingBvn || isCheckingExist ? (
              <>
                <Spinner className="size-4" />
                {isCheckingExist ? "Checking..." : "Verifying..."}
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </motion.div>
      </FieldGroup>
    </form>
  );
}

function MandateForm({ onSubmit: onFormSubmit, isPending }: { onSubmit: (data: MandateFormValues) => void; isPending: boolean }) {
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MandateFormValues>({
    resolver: zodResolver(mandateSchema),
    defaultValues: {
      mandate: "",
      indemnityAccepted: false,
    },
  });

  const mandate = watch("mandate");
  const indemnityAccepted = watch("indemnityAccepted");

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
      <FieldGroup className="gap-4">
        <div className="mb-2">
          <h3 className="text-base font-normal text-meristem-grey-700 dark:text-dark-50">
            Account Operation Mode
          </h3>
        </div>

        <AnimatedFormField>
          <Field>
            <FieldLabel htmlFor="mandate" className="font-light text-meristem-grey-400 dark:text-dark-200">
              Mandate<span className="text-error">*</span>
            </FieldLabel>
            <FieldContent>
              <Select value={mandate} onValueChange={(val) => setValue("mandate", val)}>
                <SelectTrigger className="h-12 w-full">
                  <SelectValue placeholder="Select Option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SINGLE_TO_SIGN">
                    Single Operation: Either holder can operate independently
                  </SelectItem>
                  <SelectItem value="BOTH_TO_SIGN">
                    Joint Operation: Dual approval required
                  </SelectItem>
                </SelectContent>
              </Select>
              <FieldError errors={[errors.mandate]} />
            </FieldContent>
          </Field>
        </AnimatedFormField>

        <AnimatedFormField>
          <Field>
            <div className="flex items-start gap-3">
              <Checkbox
                id="indemnityAccepted"
                checked={indemnityAccepted}
                onCheckedChange={(checked) => setValue("indemnityAccepted", checked === true)}
                className="mt-0.5 border-meristem-grey-300 dark:border-meristem-grey-600"
              />
              <Label
                htmlFor="indemnityAccepted"
                className="cursor-pointer text-xs sm:text-sm font-light leading-relaxed text-meristem-grey-600 dark:text-meristem-grey-200"
              >
                I undertake to fully indemnify the company against any claims, losses, or
                liabilities resulting from the actions of either or both holders.
              </Label>
            </div>
            {errors.indemnityAccepted && <FieldError errors={[errors.indemnityAccepted]} />}
          </Field>
        </AnimatedFormField>

        <motion.div variants={staggerItem}>
          <Button
            type="submit"
            className="mt-2 h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:opacity-100 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350"
            disabled={isPending || !indemnityAccepted}
          >
            {isPending ? (
              <>
                <Spinner className="size-4" />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </motion.div>
      </FieldGroup>
      </motion.div>
    </form>
  );
}

export function JointAccountForm() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>(TABS[0]);
  const [currentStep, setCurrentStep] = useState(1);
  const { mutate: createJointAccount, isPending: isSubmitting } = useJointAccount();
  const { mutate: sendOtp, isPending: isSendingOtp } = useSendOtp(OtpType.JOINT_EMAIL_VERIFICATION);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setTempPhone = useAuthStore((state) => state.setTempPhone);
  const setTempBvn = useAuthStore((state) => state.setTempBvn);
  const setPasswordFlowType = useAuthStore((state) => state.setPasswordFlowType);
  const jointPrimaryData = useAuthStore((state) => state.jointPrimaryData);
  const jointSecondaryData = useAuthStore((state) => state.jointSecondaryData);
  const setJointPrimaryData = useAuthStore((state) => state.setJointPrimaryData);
  const setJointSecondaryData = useAuthStore((state) => state.setJointSecondaryData);
  const signUpSubsidiary = useAuthStore((state) => state.signUpSubsidiary);
  const signupConsent = useAuthStore((state) => state.signupConsent);
  const onboardingProcessKey = useAuthStore((state) => state.onboardingProcessKey);
  const jointSecondaryProcessKey = useAuthStore((state) => state.jointSecondaryProcessKey);

  // Permissions & consent are collected upfront on /customer-preference; bounce back if missing.
  useEffect(() => {
    if (!signupConsent?.privacyAccepted || !signupConsent?.termsAccepted) {
      router.replace("/customer-preference");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signupConsent]);

  // Restore step 2 if both holders already completed
  const bothHoldersComplete = !!(jointPrimaryData && jointSecondaryData);
  if (bothHoldersComplete && currentStep !== 2) {
    setCurrentStep(2);
  }

  const handlePrimaryComplete = (data: HolderData) => {
    setJointPrimaryData(data);
    setActiveTab(TABS[1]);
  };

  const handleSecondaryComplete = (data: HolderData) => {
    setJointSecondaryData(data);
    setCurrentStep(2);
  };

  const handleFinalSubmit = (data: MandateFormValues) => {
    if (!jointPrimaryData || !jointSecondaryData) return;

    createJointAccount(
      {
        mandateType: data.mandate,
        primary: {
          ...jointPrimaryData,
          referralCode: jointPrimaryData.referralCode || undefined,
          signUpSubsidiary,
          dataSharing: signupConsent?.dataSharing ?? false,
          marketingDataSharing: signupConsent?.marketingDataSharing ?? false,
          aiAndAnalyticsDataSharing: signupConsent?.aiAndAnalyticsDataSharing ?? false,
          key: onboardingProcessKey ?? undefined,
        },
        secondary: {
          ...jointSecondaryData,
          referralCode: jointSecondaryData.referralCode || undefined,
          key: jointSecondaryProcessKey ?? undefined,
        },
      },
      {
        onSuccess: () => {
          const email = jointPrimaryData.email;
          const phone = jointPrimaryData.phoneNumber;
          setTempEmail(email);
          setTempPhone(phone);
          setTempBvn(jointPrimaryData.bvn);
          setPasswordFlowType("joint-account");
          sendOtp(
            { recipient: email },
            {
              onSuccess: () => {
                router.push("/verify-otp");
              },
            }
          );
        },
      }
    );
  };

  return (
    <FormPanel>
      <div className="mb-6 space-y-4">
        <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-dark-50">
          Create Joint Profile
        </h1>

        <FormStepper totalSteps={TOTAL_STEPS} currentStep={currentStep} />

        <p className="text-sm font-light text-error">
          Complete all required fields for both account holders
        </p>

        <FormTabs
          tabs={[...TABS]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          disabled={currentStep === 2}
        />
      </div>

      {currentStep === 1 && (
        <>
          <div className={activeTab === TABS[0] ? "block" : "hidden"}>
            <HolderForm
              onComplete={handlePrimaryComplete}
              defaultValues={jointPrimaryData || undefined}
              isPrimary={true}
            />
          </div>
          <div className={activeTab === TABS[1] ? "block" : "hidden"}>
            <HolderForm
              onComplete={handleSecondaryComplete}
              defaultValues={jointSecondaryData || undefined}
              isPrimary={false}
            />
          </div>
        </>
      )}

      {currentStep === 2 && (
        <MandateForm onSubmit={handleFinalSubmit} isPending={isSubmitting || isSendingOtp} />
      )}

      <div className="mt-4 text-center">
        <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
          Already have a Joint Account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-meristem-green hover:underline dark:text-dark-green-200"
          >
            Login
          </Link>
        </p>
      </div>
    </FormPanel>
  );
}
