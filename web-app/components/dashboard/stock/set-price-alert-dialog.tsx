"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "motion/react";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type AlertType = "price" | "volume" | "change";
type AlertFrequency = "once" | "next24h" | "recurring";

const tabs: { value: AlertType; label: string }[] = [
  { value: "price", label: "Price" },
  { value: "volume", label: "Volume" },
  { value: "change", label: "% Change" },
];

const priceConditions = [
  { value: "move_above", label: "Move Above" },
  { value: "move_below", label: "Move Below" },
];

const volumeConditions = [
  { value: "exceeds", label: "Exceeds" },
  { value: "falls_below", label: "Falls Below" },
];

const changeConditions = [
  { value: "gain", label: "Gain" },
  { value: "loss", label: "Loss" },
];

const priceSchema = z.object({
  condition: z.string().min(1, "Please select a condition"),
  value: z.string().min(1, "Please enter a price"),
  frequency: z.enum(["once", "next24h", "recurring"]),
});

const volumeSchema = z.object({
  condition: z.string().min(1, "Please select a condition"),
  value: z.string().min(1, "Please enter a volume"),
  frequency: z.enum(["once", "next24h", "recurring"]),
});

const changeSchema = z.object({
  condition: z.string().min(1, "Please select a condition"),
  value: z.string().min(1, "Please enter a percentage"),
  frequency: z.enum(["once", "next24h", "recurring"]),
});

type FormData = z.infer<typeof priceSchema>;

interface SetPriceAlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  symbol: string;
}

export function SetPriceAlertDialog({
  open,
  onOpenChange,
  symbol,
}: SetPriceAlertDialogProps) {
  const [activeTab, setActiveTab] = useState<AlertType>("price");

  const getDefaultCondition = (tab: AlertType) => {
    switch (tab) {
      case "price":
        return "move_above";
      case "volume":
        return "exceeds";
      case "change":
        return "gain";
    }
  };

  const getSchema = () => {
    switch (activeTab) {
      case "price":
        return priceSchema;
      case "volume":
        return volumeSchema;
      case "change":
        return changeSchema;
    }
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(getSchema()),
    defaultValues: {
      condition: getDefaultCondition("price"),
      value: "",
      frequency: "once",
    },
    mode: "onChange",
  });

  const frequency = watch("frequency");
  const condition = watch("condition");
  const value = watch("value");

  const handleTabChange = (tab: AlertType) => {
    setActiveTab(tab);
    reset({
      condition: getDefaultCondition(tab),
      value: "",
      frequency: "once",
    });
  };

  const onSubmit = (data: FormData) => {
    const alertTypeLabels = {
      price: "Price",
      volume: "Volume",
      change: "% Change",
    };

    const conditionLabel = data.condition.replace(/_/g, " ");
    const valueDisplay = activeTab === "change" ? `${data.value}%` : data.value;

    toast.success(`${alertTypeLabels[activeTab]} alert created for ${symbol}`, {
      description: `You'll be notified when the ${activeTab} ${conditionLabel} ${valueDisplay}`,
    });

    reset({
      condition: getDefaultCondition("price"),
      value: "",
      frequency: "once",
    });
    setActiveTab("price");
    onOpenChange(false);
  };

  const getConditions = () => {
    switch (activeTab) {
      case "price":
        return priceConditions;
      case "volume":
        return volumeConditions;
      case "change":
        return changeConditions;
    }
  };

  const getPlaceholder = () => {
    switch (activeTab) {
      case "price":
        return "Enter Price";
      case "volume":
        return "Enter Volume";
      case "change":
        return "Enter %";
    }
  };

  const isFormValid = condition && value && frequency;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px] bg-white p-6 dark:bg-dark-700">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-meristem-grey-700 dark:text-dark-100">
            Set Price Alert
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2">
          <div className="relative grid h-10 w-full grid-cols-3 rounded-lg border border-meristem-grey-150 p-1 dark:border-dark-500">
            <motion.div
              className="absolute inset-y-1 left-1 w-[calc(33.333%-2.67px)] rounded-md bg-meristem-grey-150 dark:bg-dark-500"
              initial={false}
              animate={{
                x: `calc(${tabs.findIndex((t) => t.value === activeTab) * 100}% + ${tabs.findIndex((t) => t.value === activeTab) * 4}px)`,
              }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleTabChange(tab.value)}
                className={cn(
                  "relative z-10 rounded-md text-sm font-medium transition-colors",
                  activeTab === tab.value
                    ? "text-meristem-grey-700 dark:text-dark-100"
                    : "text-meristem-grey-400 hover:text-meristem-grey-500 dark:text-dark-200 dark:hover:text-dark-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <div className="space-y-4">
              <Select
                key={activeTab}
                value={condition}
                onValueChange={(val) => setValue("condition", val, { shouldValidate: true })}
              >
                    <SelectTrigger className="h-12 w-full rounded-lg border border-meristem-grey-150 bg-white text-sm text-meristem-grey-700 dark:border-dark-500 dark:bg-dark-650 dark:text-dark-100">
                      <SelectValue>
                        {getConditions().find((c) => c.value === condition)?.label || "Select condition"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="dark:bg-dark-700">
                      {getConditions().map((cond) => (
                        <SelectItem
                          key={cond.value}
                          value={cond.value}
                          className="dark:text-dark-100 dark:focus:bg-dark-500"
                        >
                          {cond.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    {...register("value")}
                    placeholder={getPlaceholder()}
                    className="h-12 rounded-lg border border-meristem-grey-150 bg-white text-sm text-meristem-grey-700 placeholder:text-meristem-grey-300 dark:border-dark-500 dark:bg-dark-650 dark:text-dark-100 dark:placeholder:text-dark-200"
                    type="number"
                    step="any"
                  />

                  <div className="space-y-2">
                    <p className="text-sm text-meristem-grey-500 dark:text-dark-200">
                      Alert Frequency
                    </p>
                    <div className="flex gap-2">
                      {(
                        [
                          { value: "once", label: "Once" },
                          { value: "next24h", label: "Next 24h" },
                          { value: "recurring", label: "Recurring" },
                        ] as const
                      ).map((freq) => (
                        <button
                          key={freq.value}
                          type="button"
                          onClick={() =>
                            setValue("frequency", freq.value as AlertFrequency, { shouldValidate: true })
                          }
                          className={cn(
                            "rounded-full border px-4 py-2 text-sm font-medium transition-all",
                            frequency === freq.value
                              ? "border-meristem-grey-500 bg-white text-meristem-grey-700 dark:border-dark-100 dark:bg-dark-500 dark:text-dark-100"
                              : "border-meristem-grey-150 bg-transparent text-meristem-grey-400 hover:border-meristem-grey-300 dark:border-dark-500 dark:text-dark-200 dark:hover:border-dark-400"
                          )}
                        >
                          {freq.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg bg-secondary-purple-100 p-3 dark:bg-secondary-purple-800/30">
                    <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
                      <Info className="size-5 text-secondary-purple" />
                    </div>
                    <p className="text-xs leading-relaxed text-meristem-grey-500 dark:text-dark-200">
                      Exchanges aim to process market orders quickly at the best
                      available price. In low-liquidity markets, the price you get
                      may differ from the one displayed when you placed your order
                      (sometimes higher).
                    </p>
              </div>
            </div>

            <Button
              type="submit"
              disabled={!isFormValid}
              className="h-12 w-full rounded-lg bg-meristem-green text-sm font-medium text-white transition-opacity hover:bg-meristem-green-100 disabled:opacity-50"
            >
              Create Alert
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

