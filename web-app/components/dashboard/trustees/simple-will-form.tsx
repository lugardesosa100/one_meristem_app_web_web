"use client";

import { contentFadeIn } from "@/components/dashboard/animation-variants";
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
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { PhoneInput } from "./phone-input";
import {
  SimpleWillFormProvider as ContextProvider,
  useSimpleWillFormContext,
} from "./simple-will-form-context";
import {
  assetCategoryOptions,
  beneficiaryOptions,
  beneficiarySchema,
  maritalStatusOptions,
  personalInformationSchema,
  propertyOptions,
  titleOptions,
  willExecutorSchema,
  type BeneficiaryFormData,
  type PersonalInformationFormData,
  type WillExecutorFormData,
} from "./simple-will-schemas";
import { StepIndicator } from "./step-indicator";

export { SimpleWillFormProvider } from "./simple-will-form-context";

interface SimpleWillFormProps {
  initialData?: {
    personalInformation?: Partial<PersonalInformationFormData>;
    beneficiary?: Partial<BeneficiaryFormData>;
    willExecutor?: Partial<WillExecutorFormData>;
  };
}

const MOCK_USER_DATA = {
  lastName: "Usoro",
  firstName: "Imeh",
  emailAddress: "johndoe@meristemng.com",
  phoneNumber: {
    countryCode: "NG",
    number: "9054627390",
  },
};

export function SimpleWillFormStepper() {
  const { currentStepIndex, STEPS } = useSimpleWillFormContext();

  return (
    <StepIndicator
      steps={STEPS.map((step) => ({ id: step.id, label: step.label }))}
      currentStepIndex={currentStepIndex}
    />
  );
}

export function SimpleWillFormContent({
  initialData,
}: SimpleWillFormProps = {}) {
  const { currentStep, setCurrentStep, STEPS } = useSimpleWillFormContext();
  const [formData, setFormData] = useState({
    personalInformation: {
      ...MOCK_USER_DATA,
      title: initialData?.personalInformation?.title || "",
      middleName: initialData?.personalInformation?.middleName || "",
      maritalStatus: initialData?.personalInformation?.maritalStatus || "",
    },
    beneficiary: {
      assetCategory: initialData?.beneficiary?.assetCategory || "",
      property: initialData?.beneficiary?.property || "",
      beneficiaryDetails:
        Array.isArray(initialData?.beneficiary?.beneficiaryDetails) &&
        initialData.beneficiary.beneficiaryDetails.length > 0
          ? initialData.beneficiary.beneficiaryDetails
          : [""],
    },
    willExecutor: {
      executorName: initialData?.willExecutor?.executorName || "",
      executorAddress: initialData?.willExecutor?.executorAddress || "",
    },
  });

  const personalForm = useForm<PersonalInformationFormData>({
    resolver: zodResolver(personalInformationSchema),
    defaultValues: formData.personalInformation,
  });

  const beneficiaryForm = useForm<BeneficiaryFormData>({
    resolver: zodResolver(beneficiarySchema),
    defaultValues: formData.beneficiary,
  });

  const executorForm = useForm<WillExecutorFormData>({
    resolver: zodResolver(willExecutorSchema),
    defaultValues: formData.willExecutor,
  });

  const handleNext = async () => {
    let isValid = false;

    if (currentStep === "personal") {
      isValid = await personalForm.trigger();
      if (isValid) {
        const values = personalForm.getValues();
        setFormData((prev) => ({
          ...prev,
          personalInformation: {
            ...values,
            middleName: values.middleName || "",
          },
        }));
        setCurrentStep("beneficiary");
      }
    } else if (currentStep === "beneficiary") {
      isValid = await beneficiaryForm.trigger();
      if (isValid) {
        setFormData((prev) => ({
          ...prev,
          beneficiary: beneficiaryForm.getValues(),
        }));
        setCurrentStep("executor");
      }
    }
  };

  const handleSubmit = async (data: WillExecutorFormData) => {
    setFormData((prev) => ({
      ...prev,
      willExecutor: data,
    }));

    console.log("Form submitted:", {
      ...formData,
      willExecutor: data,
    });
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {currentStep === "personal" && (
          <PersonalInformationStep
            key="personal"
            form={personalForm}
            formData={formData.personalInformation}
          />
        )}
        {currentStep === "beneficiary" && (
          <BeneficiaryStep
            key="beneficiary"
            form={beneficiaryForm}
            formData={formData.beneficiary}
          />
        )}
        {currentStep === "executor" && (
          <WillExecutorStep
            key="executor"
            form={executorForm}
            onSubmit={handleSubmit}
          />
        )}
      </AnimatePresence>

      <div className="flex justify-end pt-4">
        {currentStep !== "executor" ? (
          <Button
            type="button"
            onClick={handleNext}
            className="bg-mtl-blue-300 text-white hover:bg-mtl-blue-400 dark:bg-mtl-blue dark:hover:bg-mtl-blue-300"
          >
            Save & Continue
          </Button>
        ) : (
          <Button
            type="submit"
            form="executor-form"
            className="bg-mtl-blue-300 text-white hover:bg-mtl-blue-400 dark:bg-mtl-blue dark:hover:bg-mtl-blue-300"
          >
            Submit
          </Button>
        )}
      </div>
    </div>
  );
}

export function SimpleWillForm({ initialData }: SimpleWillFormProps) {
  return (
    <ContextProvider>
      <div className="space-y-6">
        <SimpleWillFormStepper />
        <SimpleWillFormContent initialData={initialData} />
      </div>
    </ContextProvider>
  );
}

function PersonalInformationStep({
  form,
  formData,
}: {
  form: ReturnType<typeof useForm<PersonalInformationFormData>>;
  formData: PersonalInformationFormData;
}) {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = form;

  const titleValue = watch("title");
  const maritalStatusValue = watch("maritalStatus");

  return (
    <motion.div
      key="personal"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={contentFadeIn}
      className="space-y-6"
    >
      <h2 className="text-xl font-semibold text-meristem-grey-700 dark:text-white">
        Your details
      </h2>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="space-y-2 lg:col-span-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Title
          </Label>
          <Select
            value={titleValue || ""}
            onValueChange={(value) => form.setValue("title", value)}
          >
            <SelectTrigger
              className={cn(
                "!h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                errors.title && "border-destructive"
              )}
            >
              <SelectValue placeholder="Select Your Title" />
            </SelectTrigger>
            <SelectContent>
              {titleOptions.map((title) => (
                <SelectItem key={title} value={title}>
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.title && (
            <p className="text-xs text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            First Name
          </Label>
          <div className="relative">
            <Input
              {...register("firstName")}
              value={formData.firstName}
              disabled
              className="h-12 border border-meristem-grey-150 bg-meristem-grey-350 pr-10 dark:border-dark-300 dark:bg-dark-650"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Lock className="size-4 text-meristem-grey-400" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Last Name
          </Label>
          <div className="relative">
            <Input
              {...register("lastName")}
              value={formData.lastName}
              disabled
              className="h-12 border border-meristem-grey-150 bg-meristem-grey-350 pr-10 dark:border-dark-300 dark:bg-dark-650"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Lock className="size-4 text-meristem-grey-400" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Email Address
          </Label>
          <div className="relative">
            <Input
              {...register("emailAddress")}
              type="email"
              value={formData.emailAddress}
              disabled
              className="h-12 border border-meristem-grey-150 bg-meristem-grey-350 pr-10 dark:border-dark-300 dark:bg-dark-650"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Lock className="size-4 text-meristem-grey-400" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Phone Number
          </Label>
          <Controller
            name="phoneNumber"
            control={control}
            render={({ field }) => (
              <PhoneInput
                value={field.value}
                onChange={(value) => field.onChange(value)}
                locked
                error={!!errors.phoneNumber}
              />
            )}
          />
          {errors.phoneNumber && (
            <p className="text-xs text-destructive">
              {errors.phoneNumber.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Middle Name <span className="font-normal">(Optional)</span>
          </Label>
          <Input
            {...register("middleName")}
            placeholder="eg. Saheed"
            className="h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Marital Status
          </Label>
          <Select
            value={maritalStatusValue || ""}
            onValueChange={(value) => form.setValue("maritalStatus", value)}
          >
            <SelectTrigger
              className={cn(
                "!h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                errors.maritalStatus && "border-destructive"
              )}
            >
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              {maritalStatusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.maritalStatus && (
            <p className="text-xs text-destructive">
              {errors.maritalStatus.message}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function BeneficiaryStep({
  form,
  formData,
}: {
  form: ReturnType<typeof useForm<BeneficiaryFormData>>;
  formData: BeneficiaryFormData;
}) {
  const {
    formState: { errors },
    control,
    watch,
  } = form;

  const { fields, append } = useFieldArray({
    control,
    // @ts-expect-error - TypeScript inference issue with useFieldArray
    name: "beneficiaryDetails",
  });

  const selectedBeneficiaries = watch("beneficiaryDetails") || [];

  return (
    <motion.div
      key="beneficiary"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={contentFadeIn}
      className="space-y-6"
    >
      <h2 className="text-xl font-semibold text-meristem-grey-700 dark:text-white">
        Assign Asset(s) to Beneficiaries
      </h2>

      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Asset Details
          </h3>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
                Asset Category
              </Label>
              <Select
                value={formData.assetCategory}
                onValueChange={(value) => form.setValue("assetCategory", value)}
              >
                <SelectTrigger
                  className={cn(
                    "!h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                    errors.assetCategory && "border-destructive"
                  )}
                >
                  <SelectValue placeholder="Select Asset Category" />
                </SelectTrigger>
                <SelectContent>
                  {assetCategoryOptions.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.assetCategory && (
                <p className="text-xs text-destructive">
                  {errors.assetCategory.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
                Property
              </Label>
              <Select
                value={formData.property}
                onValueChange={(value) => form.setValue("property", value)}
              >
                <SelectTrigger
                  className={cn(
                    "!h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                    errors.property && "border-destructive"
                  )}
                >
                  <SelectValue placeholder="Select Property" />
                </SelectTrigger>
                <SelectContent>
                  {propertyOptions.map((property) => (
                    <SelectItem key={property} value={property}>
                      {property}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.property && (
                <p className="text-xs text-destructive">
                  {errors.property.message}
                </p>
              )}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => append("")}
            className="mt-6 w-full h-12 border-mtl-blue-400 text-mtl-blue-400 hover:bg-mtl-blue-50 dark:border-mtl-blue-400 dark:text-mtl-blue-400 dark:hover:bg-mtl-blue-800/20"
          >
            <Plus className="size-4" />
            Add More Beneficiaries
          </Button>
        </div>

        <div className="mt-10 space-y-4">
          <h3 className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
            Beneficiary Details
          </h3>
          <div className="space-y-4">
            {fields.map((field, index) => {
              const currentValue = selectedBeneficiaries[index];
              const availableOptions = beneficiaryOptions.filter(
                (option) =>
                  option === currentValue ||
                  !selectedBeneficiaries.includes(option)
              );

              return (
                <div key={field.id} className="space-y-2">
                  <Controller
                    name={`beneficiaryDetails.${index}`}
                    control={control}
                    render={({ field: controllerField }) => (
                      <Select
                        value={controllerField.value || ""}
                        onValueChange={controllerField.onChange}
                      >
                        <SelectTrigger
                          className={cn(
                            "!h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                            errors.beneficiaryDetails?.[index] &&
                              "border-destructive"
                          )}
                        >
                          <SelectValue placeholder="Select Beneficiary" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableOptions.map((beneficiary) => (
                            <SelectItem key={beneficiary} value={beneficiary}>
                              {beneficiary}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.beneficiaryDetails?.[index] && (
                    <p className="text-xs text-destructive">
                      {errors.beneficiaryDetails[index]?.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function WillExecutorStep({
  form,
  onSubmit,
}: {
  form: ReturnType<typeof useForm<WillExecutorFormData>>;
  onSubmit: (data: WillExecutorFormData) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <motion.div
      key="executor"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={contentFadeIn}
      className="space-y-6"
    >
      <h2 className="text-xl font-semibold text-meristem-grey-700 dark:text-white">
        Will Executor Information
      </h2>

      <form
        id="executor-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              Name of Will Executor
            </Label>
            <Input
              {...register("executorName")}
              placeholder="Enter will Executor Name"
              className={cn(
                "h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                errors.executorName && "border-destructive"
              )}
            />
            {errors.executorName && (
              <p className="text-xs text-destructive">
                {errors.executorName.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              Address of Will Executor
            </Label>
            <Input
              {...register("executorAddress")}
              placeholder="Enter Will Executor Address"
              className={cn(
                "h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                errors.executorAddress && "border-destructive"
              )}
            />
            {errors.executorAddress && (
              <p className="text-xs text-destructive">
                {errors.executorAddress.message}
              </p>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-10 border-mtl-blue-400 text-mtl-blue-400 hover:bg-mtl-blue-50 dark:border-mtl-blue-400 dark:text-mtl-blue-400 dark:hover:bg-mtl-blue-800/20"
        >
          + Add More Executors
        </Button>
      </form>
    </motion.div>
  );
}
