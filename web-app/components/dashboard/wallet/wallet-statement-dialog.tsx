"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, ChevronDown } from "lucide-react";
import { toast } from "sonner";

import { NairaIcon, DollarIcon } from "@/components/svgs";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { useUser } from "@/hooks/use-user";
import { useWalletStatement } from "@/hooks/use-wallet";
import { handleApiError } from "@/lib/axios";
import { cn } from "@/lib/utils";

function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain || localPart.length < 4) return email;
  const visible = localPart.slice(0, 4);
  return `${visible}****@${domain}`;
}

const walletStatementSchema = z
  .object({
    wallet: z.enum(["NGN", "USD"], {
      message: "Please select a wallet",
    }),
    startDate: z.date({
      message: "Please select a start date",
    }),
    endDate: z.date({
      message: "Please select an end date",
    }),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });

type WalletStatementFormData = z.infer<typeof walletStatementSchema>;

interface WalletStatementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  walletBalances: {
    ngn: number;
    usd: number;
  };
}

export function WalletStatementDialog({
  open,
  onOpenChange,
  walletBalances,
}: WalletStatementDialogProps) {
  const { subsidiary } = useSubsidiary();
  const { user } = useUser();
  const { mutateAsync: getStatement, isPending: isLoading } = useWalletStatement();

  const userEmail = user?.email || "";
  const maskedEmail = userEmail ? maskEmail(userEmail) : "";

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<WalletStatementFormData>({
    resolver: zodResolver(walletStatementSchema),
    defaultValues: {
      wallet: "NGN",
    },
    mode: "onChange",
  });

  const startDate = watch("startDate");

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const getWalletBalance = (wallet: "NGN" | "USD") => {
    return wallet === "NGN" ? walletBalances.ngn : walletBalances.usd;
  };

  const onSubmit = async (data: WalletStatementFormData) => {
    try {
      const response = await getStatement({
        startDate: data.startDate.toISOString().split("T")[0],
        endDate: data.endDate.toISOString().split("T")[0],
      });

      if (!response.data.success) {
        toast.error(response.data.message || "Failed to generate statement");
        return;
      }

      onOpenChange(false);
      reset();

      toast.success("Statement Generated", {
        description:
          response.data.message ||
          `Your ${data.wallet} wallet statement from ${format(
            data.startDate,
            "MMM d, yyyy"
          )} to ${format(
            data.endDate,
            "MMM d, yyyy"
          )} has been sent to ${userEmail}.`,
      });
    } catch (error) {
      const apiError = handleApiError(error);
      toast.error(apiError.message || "Failed to generate statement", {
        description: "Please try again later.",
      });
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      reset();
      onOpenChange(false);
    }
  };

  return (
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent>
        <SideDialogHeader>
          <SideDialogTitle>Wallet Statement</SideDialogTitle>
          <SideDialogDescription className="text-xs sm:text-sm">
            Your statement will be sent to {maskedEmail}
          </SideDialogDescription>
        </SideDialogHeader>

        <SideDialogBody>
          <form
            id="wallet-statement-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            {/* Wallet Selector */}
            <div>
              <Controller
                name="wallet"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isLoading}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-auto data-[size=default]:h-auto w-full rounded-lg border border-neutral-350 px-4 py-1",
                        "bg-neutral-100 dark:border-dark-300 dark:bg-dark-550",
                        "focus:ring-0 focus:ring-offset-0",
                        "[&>svg]:hidden"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex size-9 bg-neutral-350 items-center justify-center rounded-full"
                        >
                          {field.value === "NGN" ? (
                            <NairaIcon size={16} color="#696D77" />
                          ) : (
                            <DollarIcon size={16} color="#696D77" />
                          )}
                        </div>
                        <span className="text-sm font-light text-meristem-grey-425 dark:text-white">
                          {field.value} wallet
                        </span>
                        <ChevronDown className="size-4 text-meristem-grey-400 dark:text-meristem-grey-500" />
                      </div>
                      <span className="ml-auto text-sm font-normal text-meristem-grey-600 dark:text-white">
                        {field.value === "NGN" ? "₦" : "$"}
                        {formatBalance(getWalletBalance(field.value || "NGN"))}
                      </span>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-meristem-grey-150 p-1 dark:border-dark-300 dark:bg-dark-500">
                      <SelectItem
                        value="NGN"
                        className="rounded-lg px-3 py-3 focus:bg-(--subsidiary-accent) dark:focus:bg-dark-400"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="flex size-9 items-center bg-neutral-350 justify-center rounded-full"
                          >
                            <NairaIcon size={16} color="#696D77" />
                          </div>
                          <div className="flex flex-col items-start">
                            <span className="text-sm font-normal">
                              NGN wallet
                            </span>
                            <span className="text-xs text-meristem-grey-500">
                              ₦{formatBalance(walletBalances.ngn)}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="USD"
                        className="rounded-lg px-3 py-3 focus:bg-(--subsidiary-accent) dark:focus:bg-dark-400"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="flex size-9  bg-neutral-350 items-center justify-center rounded-full"
                           
                          >
                            <DollarIcon size={16} color="#696D77" />
                          </div>
                          <div className="flex flex-col items-start">
                            <span className="text-sm font-normal">
                              USD wallet
                            </span>
                            <span className="text-xs text-meristem-grey-500">
                              ${formatBalance(walletBalances.usd)}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Start Date */}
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
                        variant="outline"
                        disabled={isLoading}
                        className={cn(
                          "h-12 w-full justify-between rounded-xl border-neutral-350 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent",
                          !field.value && "text-meristem-grey-400",
                          errors.startDate && "border-error dark:border-error"
                        )}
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
                          date <
                            new Date(
                              new Date().setFullYear(
                                new Date().getFullYear() - 1
                              )
                            )
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.startDate && (
                <p className="text-xs text-error">
                  {errors.startDate.message}
                </p>
              )}
            </div>

            {/* End Date */}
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
                        variant="outline"
                        disabled={isLoading || !startDate}
                        className={cn(
                          "h-12 w-full justify-between rounded-xl border-neutral-350 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent",
                          !field.value && "text-meristem-grey-400",
                          errors.endDate && "border-error dark:border-error"
                        )}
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
                        disabled={(date) =>
                          date > new Date() ||
                          (startDate && date <= startDate)
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.endDate && (
                <p className="text-xs text-error">{errors.endDate.message}</p>
              )}
            </div>
          </form>
        </SideDialogBody>

        <SideDialogFooter>
          <Button
            type="submit"
            form="wallet-statement-form"
            disabled={!isValid || isLoading}
            className={`h-12 w-full rounded-xl text-sm ${isValid && !isLoading ? "bg-meristem-grey-900" : undefined} font-normal text-white disabled:bg-meristem-grey-175 disabled:text-neutral-50 disabled:opacity-100 dark:disabled:bg-dark-350 dark:disabled:text-dark-200`}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Spinner className="size-5" />
                Generating...
              </span>
            ) : (
              "Continue"
            )}
          </Button>
        </SideDialogFooter>
      </SideDialogContent>
    </SideDialog>
  );
}
