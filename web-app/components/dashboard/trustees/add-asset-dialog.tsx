"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Upload, X } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import type { AssetCategory, AssetFormField } from "./types";
import {
  assetCategories,
  getFormFieldsForCategory,
  getAlternateAssetFields,
} from "./asset-form-data";
import { getSchemaForCategory } from "./asset-form-schemas";
import { CurrencyInput } from "./currency-input";
import { usePfaList } from "@/hooks/use-will";

interface AddAssetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddAssetDialog({ open, onOpenChange }: AddAssetDialogProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<AssetCategory>("real_estate");
  const [alternateAssetType, setAlternateAssetType] = useState<string>("");
  const [formFields, setFormFields] = useState<AssetFormField[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const schema = getSchemaForCategory(selectedCategory, alternateAssetType);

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
    if (selectedCategory === "alternate_assets" && alternateAssetType) {
      setFormFields(getAlternateAssetFields(alternateAssetType));
    } else if (selectedCategory === "pension" && pfaOptions) {
      setFormFields(
        getFormFieldsForCategory(selectedCategory).map((field) =>
          field.name === "pfa" ? { ...field, options: pfaOptions } : field
        )
      );
    } else {
      setFormFields(getFormFieldsForCategory(selectedCategory));
    }
  }, [selectedCategory, alternateAssetType, pfaOptions]);

  useEffect(() => {
    updateFormFields();
    reset({} as FormData);
  }, [selectedCategory, alternateAssetType, reset, updateFormFields]);

  const handleCategoryChange = (value: AssetCategory) => {
    setSelectedCategory(value);
    setAlternateAssetType("");
    setSelectedFile(null);
  };

  const handleAlternateAssetTypeChange = (value: string) => {
    setAlternateAssetType(value);
  };

  const watchedAssetType = watch("assetType") as string | undefined;
  useEffect(() => {
    if (
      selectedCategory === "alternate_assets" &&
      watchedAssetType &&
      typeof watchedAssetType === "string" &&
      watchedAssetType !== alternateAssetType
    ) {
      setAlternateAssetType(watchedAssetType);
    }
  }, [watchedAssetType, selectedCategory, alternateAssetType]);

  const onSubmit = async (data: FormData) => {
    try {
      console.log("Form submitted:", { category: selectedCategory, data });
      toast.success("Asset added successfully!", {
        description: `Your ${
          assetCategories.find((c) => c.id === selectedCategory)?.label
        } asset has been added.`,
      });
      onOpenChange(false);
      reset({} as FormData);
      setSelectedFile(null);
    } catch {
      toast.error("Failed to add asset", {
        description: "Please try again later.",
      });
    }
  };

  const handleClear = () => {
    reset({} as FormData);
    setSelectedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = [
        "image/jpeg",
        "image/png",
        "image/svg+xml",
        "application/pdf",
      ];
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
    }
  };

  const renderField = (field: AssetFormField) => {
    const fieldError = errors[field.name as keyof typeof errors];

    switch (field.type) {
      case "text":
      case "number":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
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
                  type={field.type}
                  placeholder={field.placeholder}
                  maxLength={field.maxLength}
                  className={cn(
                    "h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                    fieldError && "border-destructive"
                  )}
                />
              )}
            />
            {fieldError && (
              <p className="text-xs text-destructive">
                {fieldError.message as string}
              </p>
            )}
          </div>
        );

      case "textarea":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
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
                  placeholder={field.placeholder}
                  maxLength={field.maxLength}
                  className={cn(
                    "h-12 border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
                    fieldError && "border-destructive"
                  )}
                />
              )}
            />
            {fieldError && (
              <p className="text-xs text-destructive">
                {fieldError.message as string}
              </p>
            )}
          </div>
        );

      case "select":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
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
                    if (
                      selectedCategory === "alternate_assets" &&
                      field.name === "assetType"
                    ) {
                      handleAlternateAssetTypeChange(value);
                    }
                  }}
                >
                  <SelectTrigger
                    className={cn(
                      "h-12 w-full border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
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
              <p className="text-xs text-destructive">
                {fieldError.message as string}
              </p>
            )}
          </div>
        );

      case "money":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              {field.label}
            </Label>
            <Controller
              name={field.name}
              control={control}
              defaultValue={
                {
                  currency: "NGN",
                  amount: "",
                } as unknown as FormData[typeof field.name]
              }
              render={({ field: controllerField }) => (
                <CurrencyInput
                  value={
                    controllerField.value as
                      | { currency: string; amount: string }
                      | undefined
                  }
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
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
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
                        variant="outline"
                        className={cn(
                          "h-12 w-full justify-start border border-meristem-grey-150 bg-meristem-grey-350 text-left font-normal dark:border-dark-300 dark:bg-dark-650",
                          !dateValue && "text-muted-foreground",
                          fieldError && "border-destructive"
                        )}
                      >
                        <CalendarIcon className="mr-2 size-4" />
                        {dateValue ? (
                          format(new Date(dateValue), "PPP")
                        ) : (
                          <span>{field.placeholder}</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dateValue ? new Date(dateValue) : undefined}
                        onSelect={(date) =>
                          controllerField.onChange(date?.toISOString())
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                );
              }}
            />
            {fieldError && (
              <p className="text-xs text-destructive">
                {fieldError.message as string}
              </p>
            )}
          </div>
        );

      case "file":
        return (
          <div key={field.name} className="space-y-2">
            <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              {field.label}
            </Label>
            <div
              className={cn(
                "relative cursor-pointer rounded-lg border-2 border-dashed border-meristem-grey-150 bg-meristem-grey-350 p-6 transition-colors hover:border-mtl-blue dark:border-dark-300 dark:bg-dark-650 dark:hover:border-mtl-blue",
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
              {selectedFile ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-meristem-grey-600 dark:text-meristem-grey-300">
                    {selectedFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="text-meristem-grey-400 hover:text-destructive"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-center">
                  <Upload className="size-8 text-mtl-blue" />
                  <p className="text-sm">
                    <span className="font-medium text-mtl-blue">
                      Click to upload
                    </span>{" "}
                    <span className="text-meristem-grey-500 dark:text-meristem-grey-400">
                      or drag and drop
                    </span>
                  </p>
                  <p className="text-xs text-meristem-grey-400">
                    SVG, PNG, JPG (max. 5MB)
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full max-w-[calc(100%-2rem)] overflow-y-auto rounded-2xl p-0 lg:max-w-[900px]">
        <DialogHeader className="sticky top-0 z-10 bg-white px-6 pt-6 dark:bg-meristem-grey-900">
          <DialogTitle className="text-xl font-semibold text-meristem-grey-800 dark:text-white">
            Add New Assets
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-6 pb-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
                Asset Category
              </Label>
              <Select
                value={selectedCategory}
                onValueChange={(v) => handleCategoryChange(v as AssetCategory)}
              >
                <SelectTrigger className="h-12 w-full border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650">
                  <SelectValue placeholder="Select asset category" />
                </SelectTrigger>
                <SelectContent>
                  {assetCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {formFields.map((field) => (
              <div
                key={field.name}
                className={cn(
                  field.type === "file" && "lg:col-span-2",
                  field.name === "otherDetails" && "lg:col-span-2"
                )}
              >
                {renderField(field)}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="h-10 w-[150px] rounded border border-mtl-blue-400 bg-transparent text-mtl-blue-400 hover:bg-mtl-blue-50 dark:border-mtl-blue-400 dark:text-mtl-blue-400 dark:hover:bg-mtl-blue-800/20"
            >
              Clear
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-[140px] rounded bg-mtl-blue-400 text-white hover:bg-mtl-blue-500"
            >
              {isSubmitting ? "Adding..." : "Add Asset"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
