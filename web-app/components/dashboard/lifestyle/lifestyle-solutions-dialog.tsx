"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { AirtimeTopupFlow } from "./airtime-topup-flow";
import { DataTopupFlow } from "./data-topup-flow";
import { BillsPaymentDialog } from "./bills-payment-dialog";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

interface LifestyleSolutionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LifestyleSolutionsDialog({ open, onOpenChange }: LifestyleSolutionsDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);

  const [airtimeOpen, setAirtimeOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [billsOpen, setBillsOpen] = useState(false);

  const items: {
    id: string;
    label: string;
    available: boolean;
    onClick?: () => void;
  }[] = [
    {
      id: "finance-plus",
      label: "Finance+",
      available: false,
    },
    {
      id: "travel",
      label: "Travels & Hotel",
      available: true,
      onClick: () => {
        onOpenChange(false);
        router.push(`${prefix}/lifestyle/travel`);
      },
    },
    {
      id: "airtime",
      label: "Airtime Purchase",
      available: true,
      onClick: () => {
        onOpenChange(false);
        setAirtimeOpen(true);
      },
    },
    {
      id: "data",
      label: "Data Purchase",
      available: true,
      onClick: () => {
        onOpenChange(false);
        setDataOpen(true);
      },
    },
    {
      id: "bills",
      label: "Bills Payment",
      available: true,
      onClick: () => {
        onOpenChange(false);
        setBillsOpen(true);
      },
    },
  ];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md gap-0 rounded-2xl border-none p-5 shadow-xl">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-base font-medium text-meristem-grey-700 dark:text-white">
              Lifestyle Solutions
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-1">
            {items.map((item) =>
              item.available ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm text-meristem-grey-700 transition-colors hover:bg-meristem-grey-75 dark:text-white dark:hover:bg-dark-600"
                >
                  {item.label}
                  <ChevronRight className="size-4 text-meristem-grey-400 dark:text-dark-200" />
                </button>
              ) : (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>
                    <div className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-3 text-sm text-meristem-grey-300 opacity-60 dark:text-dark-400">
                      {item.label}
                      <ChevronRight className="size-4" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top">Coming Soon</TooltipContent>
                </Tooltip>
              )
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AirtimeTopupFlow open={airtimeOpen} onOpenChange={setAirtimeOpen} />
      <DataTopupFlow open={dataOpen} onOpenChange={setDataOpen} />
      <BillsPaymentDialog open={billsOpen} onOpenChange={setBillsOpen} />
    </>
  );
}
