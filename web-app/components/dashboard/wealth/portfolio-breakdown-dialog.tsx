"use client";

import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ArrowLeft, Calculator, CalendarIcon } from "lucide-react";
import { toast } from "sonner";

import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogDescription,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { useUser } from "@/hooks/use-user";
import { usePortfolioPositionByModule, useMyInvestments, useFundStatement } from "@/hooks/use-wealth";
import { formatNumber } from "@/lib/utils";

type BreakdownStep = "breakdown" | "statement";

interface CategorizedGroup {
  productId: string;
  productName: string;
  totalValue: number;
}

interface Category {
  name: string;
  color: string;
  items: CategorizedGroup[];
  total: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Mutual Funds": "#DDBCE0",
  "Treasury Bills": "#6E3E79",
  Other: "#834B91",
};

function categorize(productName: string): string {
  const name = productName.toLowerCase();
  if (/day/.test(name)) return "Treasury Bills";
  if (/fund/.test(name)) return "Mutual Funds";
  return "Other";
}

function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain || localPart.length < 4) return email;
  return `${localPart.slice(0, 4)}****@${domain}`;
}

const statementSchema = z
  .object({
    fund: z.string().min(1, "Please select a fund"),
    startDate: z.date({ message: "Please select a start date" }),
    endDate: z.date({ message: "Please select an end date" }),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });

type StatementFormData = z.infer<typeof statementSchema>;

interface PortfolioBreakdownDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currencySymbol?: string;
}

export function PortfolioBreakdownDialog({
  open,
  onOpenChange,
  currencySymbol = "₦",
}: PortfolioBreakdownDialogProps) {
  const { subsidiary } = useSubsidiary();
  const { user } = useUser();
  const [step, setStep] = useState<BreakdownStep>("breakdown");

  const { data: response, isLoading } = usePortfolioPositionByModule(open);
  const groups = useMemo(() => response?.data?.groups ?? [], [response]);

  const { data: investmentsResponse } = useMyInvestments();
  const fundOptions = useMemo(
    () =>
      (investmentsResponse?.data ?? [])
        .filter((item) => !!item.placementId)
        .map((item) => ({
          placementId: item.placementId,
          label: item.name ?? item.productDescription ?? "Fund",
        })),
    [investmentsResponse]
  );

  const fundStatementMutation = useFundStatement();
  const isSubmitting = fundStatementMutation.isPending;

  const maskedEmail = user?.email ? maskEmail(user.email) : "";

  const categories = useMemo<Category[]>(() => {
    const byCategory = new Map<string, CategorizedGroup[]>();
    for (const group of groups) {
      const category = categorize(group.productName);
      const list = byCategory.get(category) ?? [];
      list.push({ productId: group.productId, productName: group.productName, totalValue: group.totalValue });
      byCategory.set(category, list);
    }
    return Array.from(byCategory.entries()).map(([name, items]) => ({
      name,
      color: CATEGORY_COLORS[name] ?? CATEGORY_COLORS.Other,
      items,
      total: items.reduce((sum, item) => sum + item.totalValue, 0),
    }));
  }, [groups]);

  const {
    control,
    handleSubmit,
    watch,
    reset: resetForm,
    formState: { errors, isValid },
  } = useForm<StatementFormData>({
    resolver: zodResolver(statementSchema),
    mode: "onChange",
  });

  const startDate = watch("startDate");

  const handleDialogOpenChange = (next: boolean) => {
    if (!next) {
      setStep("breakdown");
      resetForm();
    }
    onOpenChange(next);
  };

  const handleBack = () => {
    if (step === "statement") {
      setStep("breakdown");
    } else {
      handleDialogOpenChange(false);
    }
  };

  const onSubmitStatement = async (data: StatementFormData) => {
    const fundLabel = fundOptions.find((option) => option.placementId === data.fund)?.label ?? "your fund";

    try {
      const blob = await fundStatementMutation.mutateAsync({
        fundAccountId: data.fund,
        startDate: data.startDate.toISOString().split("T")[0],
        endDate: data.endDate.toISOString().split("T")[0],
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fundLabel}-statement.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      handleDialogOpenChange(false);
      toast.success("Statement Downloaded", {
        description: `Your portfolio statement for ${fundLabel} from ${format(
          data.startDate,
          "MMM d, yyyy"
        )} to ${format(data.endDate, "MMM d, yyyy")} has been downloaded.`,
      });
    } catch {
      toast.error("Failed to download statement", {
        description: "Please try again later.",
      });
    }
  };

  return (
    <SideDialog open={open} onOpenChange={handleDialogOpenChange}>
      <SideDialogContent>
        {step === "breakdown" ? (
          <SideDialogHeader onBack={handleBack}>
            <div className="flex items-center justify-between">
              <SideDialogTitle>Portfolio Breakdown</SideDialogTitle>
              <span className="flex items-center gap-1 rounded-lg border border-meristem-grey-150 bg-meristem-grey-75 px-3 py-1.5 text-xs font-medium text-meristem-grey-500 dark:border-dark-400 dark:bg-dark-500 dark:text-dark-200">
                Monthly
              </span>
            </div>
          </SideDialogHeader>
        ) : (
          <div className="flex flex-col gap-3 px-5 pt-8 pb-3 sm:gap-4 sm:px-8 sm:pt-14 sm:pb-4">
            <button
              onClick={handleBack}
              className="w-fit rounded-full bg-meristem-grey-75 p-1.5 text-meristem-grey-600 transition-colors dark:bg-dark-500 dark:text-dark-100 dark:hover:bg-dark-400"
            >
              <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
            </button>
            <div>
              <SideDialogTitle>Portfolio Statement</SideDialogTitle>
              <SideDialogDescription className="mt-1 text-xs sm:text-sm">
                Your statement will be sent to {maskedEmail}
              </SideDialogDescription>
            </div>
          </div>
        )}

        {step === "breakdown" ? (
          <>
            <SideDialogBody>
              {isLoading ? (
                <div className="flex min-h-[240px] items-center justify-center">
                  <Spinner className="size-6" />
                </div>
              ) : categories.length === 0 ? (
                <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-meristem-grey-175 bg-meristem-grey-75/40 px-6 text-center dark:border-dark-300 dark:bg-dark-600/40">
                  <p className="text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                    No portfolio positions to show yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center gap-6 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-400">
                    <div className="relative size-[100px] shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categories}
                            cx="50%"
                            cy="50%"
                            innerRadius="60%"
                            outerRadius="100%"
                            paddingAngle={3}
                            dataKey="total"
                            stroke="none"
                            cornerRadius={8}
                          >
                            {categories.map((category, index) => (
                              <Cell key={`cell-${index}`} fill={category.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      {categories.map((category) => (
                        <div key={category.name} className="flex items-center gap-2 text-sm">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-meristem-grey-600 dark:text-dark-100">{category.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {categories.map((category) => (
                    <div key={category.name}>
                      <p className="mb-2 text-sm font-medium text-meristem-grey-650 dark:text-white">
                        {category.name}
                      </p>
                      <div className="overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-400">
                        {category.items.map((item) => (
                          <div
                            key={item.productId}
                            className="flex items-center justify-between px-4 py-3 text-sm border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-400"
                          >
                            <span className="text-meristem-grey-425 dark:text-dark-200">{item.productName}</span>
                            <span className="font-normal text-meristem-grey-650 dark:text-white">
                              {currencySymbol} {formatNumber(item.totalValue)}
                            </span>
                          </div>
                        ))}
                        <div className="flex items-center justify-between gap-2 bg-meristem-grey-75 px-4 py-3 dark:bg-dark-500">
                          <span className="flex items-center gap-2 text-sm text-meristem-grey-500 dark:text-dark-200">
                            <Calculator className="size-4" />
                            Total
                          </span>
                          <span className="text-sm font-semibold text-meristem-grey-700 dark:text-white">
                            {currencySymbol} {formatNumber(category.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SideDialogBody>
            <SideDialogFooter>
              <Button
                onClick={() => setStep("statement")}
                className="h-12 w-full rounded-xl bg-meristem-grey-900 text-sm font-normal text-white hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-50"
              >
                Request Portfolio Statement
              </Button>
            </SideDialogFooter>
          </>
        ) : (
          <>
            <SideDialogBody>
              <form
                id="portfolio-statement-form"
                onSubmit={handleSubmit(onSubmitStatement)}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <label className="block text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                    Fund
                  </label>
                  <Controller
                    name="fund"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                        <SelectTrigger className="h-12 w-full rounded-xl border-neutral-350 bg-transparent px-4 dark:border-dark-300 dark:bg-transparent">
                          <SelectValue placeholder="Select Fund" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-meristem-grey-150 p-1 dark:border-dark-300 dark:bg-dark-500">
                          {fundOptions.map((option) => (
                            <SelectItem
                              key={option.placementId}
                              value={option.placementId}
                              className="rounded-lg px-3 py-2.5 focus:bg-(--subsidiary-accent) dark:focus:bg-dark-400"
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.fund && <p className="text-xs text-error">{errors.fund.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                    Start date
                  </label>
                  <Controller
                    name="startDate"
                    control={control}
                    render={({ field }) => (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting}
                            className={`h-12 w-full justify-between rounded-xl border-neutral-350 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent ${
                              !field.value ? "text-meristem-grey-400" : ""
                            } ${errors.startDate ? "border-error dark:border-error" : ""}`}
                          >
                            {field.value ? (
                              format(field.value, "MMM d, yyyy")
                            ) : (
                              <span className="text-meristem-grey-400 dark:text-meristem-grey-500">
                                Select Start date
                              </span>
                            )}
                            <CalendarIcon className="size-5 text-meristem-grey-400 dark:text-meristem-grey-500" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-300 dark:bg-dark-500"
                          align="start"
                          style={
                            {
                              "--color-primary": subsidiary.colors.primary,
                              "--color-primary-foreground": "#ffffff",
                            } as React.CSSProperties
                          }
                        >
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() ||
                              date < new Date(new Date().setFullYear(new Date().getFullYear() - 1))
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                  {errors.startDate && <p className="text-xs text-error">{errors.startDate.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                    End date
                  </label>
                  <Controller
                    name="endDate"
                    control={control}
                    render={({ field }) => (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting || !startDate}
                            className={`h-12 w-full justify-between rounded-xl border-neutral-350 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent ${
                              !field.value ? "text-meristem-grey-400" : ""
                            } ${errors.endDate ? "border-error dark:border-error" : ""}`}
                          >
                            {field.value ? (
                              format(field.value, "MMM d, yyyy")
                            ) : (
                              <span className="text-meristem-grey-400 dark:text-meristem-grey-500">
                                Select End date
                              </span>
                            )}
                            <CalendarIcon className="size-5 text-meristem-grey-400 dark:text-meristem-grey-500" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-300 dark:bg-dark-500"
                          align="start"
                          style={
                            {
                              "--color-primary": subsidiary.colors.primary,
                              "--color-primary-foreground": "#ffffff",
                            } as React.CSSProperties
                          }
                        >
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date > new Date() || (startDate && date <= startDate)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                  {errors.endDate && <p className="text-xs text-error">{errors.endDate.message}</p>}
                </div>
              </form>
            </SideDialogBody>
            <SideDialogFooter>
              <Button
                type="submit"
                form="portfolio-statement-form"
                disabled={!isValid || isSubmitting}
                className="h-12 w-full rounded-xl bg-meristem-grey-900 text-sm font-normal text-white hover:bg-meristem-grey-800 disabled:bg-meristem-grey-175 disabled:text-neutral-50 disabled:opacity-100 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-50 dark:disabled:bg-dark-350 dark:disabled:text-dark-200"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Spinner className="size-5" />
                    Requesting...
                  </span>
                ) : (
                  "Continue"
                )}
              </Button>
            </SideDialogFooter>
          </>
        )}
      </SideDialogContent>
    </SideDialog>
  );
}
