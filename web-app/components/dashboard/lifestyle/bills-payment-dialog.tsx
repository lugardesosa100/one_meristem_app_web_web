"use client";

import { useState } from "react";
import { ChevronRight, Zap, Tv } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ElectricityBillFlow } from "./electricity-bill-flow";
import { CableTvFlow } from "./cable-tv-flow";

interface BillsPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BillsPaymentDialog({ open, onOpenChange }: BillsPaymentDialogProps) {
  const [electricityOpen, setElectricityOpen] = useState(false);
  const [cableOpen, setCableOpen] = useState(false);

  const items = [
    {
      id: "electricity",
      label: "Electricity",
      icon: Zap,
      onClick: () => {
        onOpenChange(false);
        setElectricityOpen(true);
      },
    },
    {
      id: "cable-tv",
      label: "Cable TV",
      icon: Tv,
      onClick: () => {
        onOpenChange(false);
        setCableOpen(true);
      },
    },
  ];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md gap-0 rounded-2xl border-none p-5 shadow-xl">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-base font-medium text-meristem-grey-700 dark:text-white">
              Bills Payment
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-meristem-grey-700 transition-colors hover:bg-meristem-grey-75 dark:text-white dark:hover:bg-dark-600"
                >
                  <Icon className="size-4 text-[#003DA5] dark:text-[#5091cd]" />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="size-4 text-meristem-grey-400 dark:text-dark-200" />
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      <ElectricityBillFlow open={electricityOpen} onOpenChange={setElectricityOpen} />
      <CableTvFlow open={cableOpen} onOpenChange={setCableOpen} />
    </>
  );
}
