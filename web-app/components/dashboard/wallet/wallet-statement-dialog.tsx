"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";
import { CalendarIcon, Wallet } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { dialogFormFieldVariant } from "../animation-variants";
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
  const [isLoading, setIsLoading] = useState(false);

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
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsLoading(false);
    onOpenChange(false);
    reset();

    toast.success("Statement Generated", {
      description: `Your ${data.wallet} wallet statement from ${format(
        data.startDate,
        "MMM d, yyyy"
      )} to ${format(
        data.endDate,
        "MMM d, yyyy"
      )} has been sent to ${userEmail}.`,
    });
  };

  const handleClose = () => {
    if (!isLoading) {
      reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-[464px] gap-0 overflow-hidden rounded-2xl border-meristem-grey-150 bg-white p-0 dark:border-dark-300 dark:bg-dark-700"
        showCloseButton={!isLoading}
      >
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 lg:p-8"
          >
            <DialogHeader className="mb-5 space-y-2">
              <DialogTitle className="text-lg font-semibold text-meristem-grey-900 dark:text-white">
                Wallet Statement
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-meristem-grey-500 dark:text-meristem-grey-300">
                Your statement will be sent to {maskedEmail}. It includes all
                transactions, deposits, withdrawals, and balances for the
                selected period. You can request statements for up to the past
                12 months.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <motion.div
                variants={dialogFormFieldVariant}
                initial="initial"
                animate="animate"
                custom={0}
              >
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
                          "h-[72px] w-full rounded-xl border-0 px-4",
                          "bg-(--subsidiary-accent) dark:bg-dark-550",
                          "focus:ring-0 focus:ring-offset-0",
                          "[&>svg]:size-5 [&>svg]:text-meristem-grey-400 dark:[&>svg]:text-meristem-grey-500"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex size-12 items-center justify-center rounded-xl bg-white dark:bg-dark-400">
                            <Wallet
                              className="size-6"
                              style={{ color: subsidiary.colors.primary }}
                            />
                          </div>
                          <div className="flex flex-col items-start">
                            <span className="text-sm font-medium text-meristem-grey-900 dark:text-white">
                              {field.value} Wallet
                            </span>
                            <span className="text-xs text-meristem-grey-500 dark:text-meristem-grey-400">
                              Available: {field.value === "NGN" ? "NGN" : "$"}{" "}
                              {formatBalance(
                                getWalletBalance(field.value || "NGN")
                              )}
                            </span>
                          </div>
                        </div>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-meristem-grey-150 p-1 dark:border-dark-300 dark:bg-dark-500">
                        <SelectItem
                          value="NGN"
                          className="rounded-lg px-3 py-3 focus:bg-(--subsidiary-accent) dark:focus:bg-dark-400"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="flex size-9 items-center justify-center rounded-lg"
                              style={{
                                backgroundColor: subsidiary.colors.primary,
                              }}
                            >
                              <Wallet className="size-4 text-white" />
                            </div>
                            <div className="flex flex-col items-start">
                              <span className="text-sm font-medium">
                                NGN Wallet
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
                              className="flex size-9 items-center justify-center rounded-lg"
                              style={{
                                backgroundColor: subsidiary.colors.primary,
                              }}
                            >
                              <Wallet className="size-4 text-white" />
                            </div>
                            <div className="flex flex-col items-start">
                              <span className="text-sm font-medium">
                                USD Wallet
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
              </motion.div>

              <motion.div
                variants={dialogFormFieldVariant}
                initial="initial"
                animate="animate"
                custom={1}
                className="space-y-3"
              >
                <label className="block text-sm font-medium text-meristem-grey-900 dark:text-white">
                  Start Date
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
                            "h-12 w-full justify-between rounded-xl border-meristem-grey-200 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent",
                            !field.value && "text-meristem-grey-400",
                            errors.startDate && "border-error dark:border-error"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "MMM d, yyyy")
                          ) : (
                            <span className="text-meristem-grey-400 dark:text-meristem-grey-500">
                              Select Date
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
              </motion.div>

              <motion.div
                variants={dialogFormFieldVariant}
                initial="initial"
                animate="animate"
                custom={2}
                className="space-y-3"
              >
                <label className="block text-sm font-medium text-meristem-grey-900 dark:text-white">
                  End Date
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
                            "h-12 w-full justify-between rounded-xl border-meristem-grey-200 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent",
                            !field.value && "text-meristem-grey-400",
                            errors.endDate && "border-error dark:border-error"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "MMM d, yyyy")
                          ) : (
                            <span className="text-meristem-grey-400 dark:text-meristem-grey-500">
                              Select Date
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
              </motion.div>

              <motion.div
                variants={dialogFormFieldVariant}
                initial="initial"
                animate="animate"
                custom={3}
                className="pt-4"
              >
                <Button
                  type="submit"
                  disabled={!isValid || isLoading}
                  className="h-14 w-full rounded-xl text-base font-medium text-white disabled:opacity-50"
                  style={{
                    backgroundColor: subsidiary.colors.primary,
                  }}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Spinner className="size-5" />
                      Generating...
                    </span>
                  ) : (
                    "Generate Statement"
                  )}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
