"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { motion } from "motion/react";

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
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { cn } from "@/lib/utils";

import type { AssetCategory, AssetFormField } from "@/components/dashboard/trustees/types";
import {
  assetCategories,
  getFormFieldsForCategory,
  getAlternateAssetFields,
} from "@/components/dashboard/trustees/asset-form-data";
import { getSchemaForCategory } from "@/components/dashboard/trustees/asset-form-schemas";
import { CurrencyInput } from "@/components/dashboard/trustees/currency-input";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import { usePfaList } from "@/hooks/use-will";

interface AddAssetContentProps {
  category: AssetCategory;
}

export function AddAssetContent({ category }: AddAssetContentProps) {
  const router = useRouter();
  const [alternateAssetType, setAlternateAssetType] = useState<string>("");
  const [formFields, setFormFields] = useState<AssetFormField[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const categoryLabel = assetCategories.find((c) => c.id === category)?.label ?? "Asset";
  const schema = getSchemaForCategory(category, alternateAssetType);

  const { data: pfaListResponse } = usePfaList();
  const pfaOptions = useMemo(
    () => pfaListResponse?.data.map((pfa) => pfa.name),
    [pfaListResponse]
  );

  type FormData = Record<string, unknown>;

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any) as any,
    defaultValues: {} as FormData,
  });

  const updateFormFields = useCallback(() => {
    if (category === "alternate_assets" && alternateAssetType) {
      setFormFields(getAlternateAssetFields(alternateAssetType));
    } else if (category === "pension" && pfaOptions) {
      setFormFields(
        getFormFieldsForCategory(category).map((field) =>
          field.name === "pfa" ? { ...field, options: pfaOptions } : field
        )
      );
    } else {
      setFormFields(getFormFieldsForCategory(category));
    }
  }, [category, alternateAssetType, pfaOptions]);

  useEffect(() => {
    updateFormFields();
  }, [updateFormFields]);

  const watchedAssetType = watch("assetType") as string | undefined;
  useEffect(() => {
    if (
      category === "alternate_assets" &&
      watchedAssetType &&
      typeof watchedAssetType === "string" &&
      watchedAssetType !== alternateAssetType
    ) {
      setAlternateAssetType(watchedAssetType);
    }
  }, [watchedAssetType, category, alternateAssetType]);

  const onSubmit = async (data: FormData) => {
    try {
      console.log("Form submitted:", { category, data });
      toast.success("Asset added successfully!", {
        description: `Your ${categoryLabel} asset has been added.`,
      });
      reset({} as FormData);
      setSelectedFile(null);
      router.push("/trustees/assets");
    } catch {
      toast.error("Failed to add asset", {
        description: "Please try again later.",
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/svg+xml", "application/pdf"];
    const maxSize = 5 * 1024 * 1024;
    if (!validTypes.includes(file.type)) {
      toast.error("Invalid file type", {
        description: "Please upload a JPG, PNG, SVG or PDF file.",
      });
      return;
    }
    if (file.size > maxSize) {
      toast.error("File too large", {
        description: "Please upload a file smaller than 5MB.",
      });
      return;
    }
    setSelectedFile(file);
  };

  const renderField = (field: AssetFormField) => {
    const fieldError = errors[field.name as keyof typeof errors];

    switch (field.type) {
      case "text":
      case "number":
      case "textarea":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
              {field.label}
            </Label>
            <Controller
              name={field.name}
              control={control}
              defaultValue={"" as unknown as FormData[typeof field.name]}
              render={({ field: controllerField }) => (
                <Input
                  {...controllerField}
                  value={(controllerField.value as string) ?? ""}
                  type={field.type === "textarea" ? "text" : field.type}
                  placeholder={field.placeholder}
                  maxLength={field.maxLength}
                  className={cn(
                    "h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700",
                    fieldError && "border-destructive"
                  )}
                />
              )}
            />
            {fieldError && (
              <p className="text-xs text-destructive">{fieldError.message as string}</p>
            )}
          </div>
        );

      case "select":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
              {field.label}
            </Label>
            <Controller
              name={field.name}
              control={control}
              defaultValue={"" as unknown as FormData[typeof field.name]}
              render={({ field: controllerField }) => (
                <Select
                  value={(controllerField.value as string) ?? ""}
                  onValueChange={(value) => {
                    controllerField.onChange(value);
                    if (category === "alternate_assets" && field.name === "assetType") {
                      setAlternateAssetType(value);
                    }
                  }}
                >
                  <SelectTrigger
                    className={cn(
                      "h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700",
                      fieldError && "border-destructive"
                    )}
                  >
                    <SelectValue placeholder={field.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {fieldError && (
              <p className="text-xs text-destructive">{fieldError.message as string}</p>
            )}
          </div>
        );

      case "money":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
              {field.label}
            </Label>
            <Controller
              name={field.name}
              control={control}
              defaultValue={{ currency: "NGN", amount: "" } as unknown as FormData[typeof field.name]}
              render={({ field: controllerField }) => (
                <CurrencyInput
                  value={controllerField.value as { currency: string; amount: string } | undefined}
                  onChange={controllerField.onChange}
                  onBlur={controllerField.onBlur}
                  placeholder={field.placeholder}
                  error={!!fieldError}
                />
              )}
            />
            {fieldError && (
              <p className="text-xs text-destructive">
                {typeof fieldError === "object" && "amount" in fieldError
                  ? (fieldError.amount as { message?: string })?.message
                  : (fieldError.message as string)}
              </p>
            )}
          </div>
        );

      case "date":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
              {field.label}
            </Label>
            <Controller
              name={field.name}
              control={control}
              render={({ field: controllerField }) => {
                const dateValue = controllerField.value as string | undefined;
                return (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "h-12 w-full justify-start rounded-lg border-meristem-grey-150 bg-white text-left font-normal dark:border-dark-500 dark:bg-dark-700",
                          !dateValue && "text-muted-foreground",
                          fieldError && "border-destructive"
                        )}
                      >
                        <CalendarIcon className="mr-2 size-4" />
                        {dateValue ? format(new Date(dateValue), "dd/MM/yyyy") : <span>{field.placeholder}</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dateValue ? new Date(dateValue) : undefined}
                        onSelect={(date) => controllerField.onChange(date?.toISOString())}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                );
              }}
            />
            {fieldError && (
              <p className="text-xs text-destructive">{fieldError.message as string}</p>
            )}
          </div>
        );

      case "file":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">
              {field.label}
            </Label>
            <div
              className={cn(
                "relative flex h-12 cursor-pointer items-center justify-between rounded-lg border border-meristem-grey-150 bg-white px-3 transition-colors hover:border-mtl-blue dark:border-dark-500 dark:bg-dark-700",
                selectedFile && "border-mtl-blue"
              )}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.svg,.pdf"
                className="hidden"
                onChange={handleFileChange}
              />
              <span className="truncate text-sm text-meristem-grey-500 dark:text-dark-200">
                {selectedFile ? selectedFile.name : field.placeholder ?? "Upload Photo"}
              </span>
              {selectedFile ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                  className="shrink-0 text-meristem-grey-400 hover:text-destructive"
                >
                  <X className="size-4" />
                </button>
              ) : (
                <Upload className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
              )}
            </div>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">PDF, JPG, PNG • Max 5MB</p>
          </div>
        );

      default:
        return null;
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
        <PageBackHeader title={`Add ${categoryLabel}`} fallbackHref="/trustees/assets/add" />
      </motion.div>

      <motion.form variants={contentFadeIn} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {formFields.map((field) => (
          <div key={field.name}>{renderField(field)}</div>
        ))}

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
