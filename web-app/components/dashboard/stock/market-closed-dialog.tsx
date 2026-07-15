"use client";

import Image from "next/image";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface MarketClosedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProceedWithLimitOrder: () => void;
}

export function MarketClosedDialog({
  open,
  onOpenChange,
  onProceedWithLimitOrder,
}: MarketClosedDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-2xl p-6 text-center">
        <div
          className="relative mx-auto flex size-[70px] items-center justify-center"
          style={{ boxShadow: "0px 0px 60px 20px #F2A5170A" }}
        >
          <Image src="/svgs/star-two.svg" alt="" width={70} height={69} className="absolute inset-0 size-full" />
          <Clock className="relative size-7 text-white" />
        </div>
        <DialogTitle className="mt-4 text-xl font-semibold text-meristem-grey-700 dark:text-white">
          Market Closed
        </DialogTitle>
        <p className="mt-2 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          The market is currently closed, but you can still place a Limit order, which will be
          executed automatically at your specified price when trading resumes.
        </p>

        <div className="mt-6 space-y-2">
          <Button
            onClick={onProceedWithLimitOrder}
            className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90"
          >
            Proceed with Limit Order
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            variant="outline"
            className="h-12 w-full rounded-lg border-meristem-grey-200 text-sm font-medium text-meristem-grey-700 dark:border-dark-400 dark:text-dark-100"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
