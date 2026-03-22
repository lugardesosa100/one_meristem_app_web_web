"use client";

import Image from "next/image";
import { WalletMinimal } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface ReviewSellOrderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderComplete?: () => void;
  symbol: string;
  stockName: string;
  logo: string;
  sharePrice: number;
  shares: number;
  processingFee: number;
}

export function ReviewSellOrderDialog({
  isOpen,
  onClose,
  onOrderComplete,
  symbol,
  stockName,
  logo,
  sharePrice,
  shares,
  processingFee,
}: ReviewSellOrderDialogProps) {
  const grossAmount = shares * sharePrice;
  const netAmount = grossAmount - processingFee;

  const formatCurrency = (value: number) => {
    return value.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handlePlaceOrder = () => {
    toast.success(
      `Successfully sold ${formatCurrency(shares)} shares of ${symbol}`,
      {
        description: `You will receive ₦${formatCurrency(netAmount)}`,
      }
    );
    onClose();
    onOrderComplete?.();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={true}
        className="max-w-md border-meristem-grey-150 bg-white p-6 dark:border-dark-500 dark:bg-dark-700"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-meristem-grey-800 dark:text-meristem-purple-50">
            Review Sell Order
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-meristem-grey-150 bg-meristem-grey-350 p-4 dark:border-dark-500 dark:bg-dark-650">
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-150 dark:bg-dark-550">
              <Image
                src={logo}
                alt={symbol}
                width={48}
                height={48}
                className="size-10 object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-meristem-grey-500 dark:text-dark-100">
                {symbol}
              </p>
              <p className="text-sm text-meristem-grey-300 dark:text-dark-200">
                {stockName}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-meristem-grey-500 dark:text-dark-100">
              ₦{formatCurrency(sharePrice)}
            </p>
            <p className="text-sm text-meristem-grey-300 dark:text-dark-200">
              Current Price
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-meristem-grey-200 dark:text-dark-200">
              No. of shares to sell
            </span>
            <span className="text-xs font-medium text-meristem-grey-500 dark:text-dark-100">
              {formatCurrency(shares)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-meristem-grey-200 dark:text-dark-200">
              Unit share price
            </span>
            <span className="text-xs font-medium text-meristem-grey-500 dark:text-dark-100">
              ₦{formatCurrency(sharePrice)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-meristem-grey-200 dark:text-dark-200">
              Gross Amount
            </span>
            <span className="text-xs font-medium text-meristem-grey-500 dark:text-dark-100">
              ₦{formatCurrency(grossAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-meristem-grey-200 dark:text-dark-200">
              Processing Fee
            </span>
            <span className="text-xs font-medium text-error">
              -₦{formatCurrency(processingFee)}
            </span>
          </div>
        </div>

        <Separator className="my-4 bg-dark-150 dark:bg-dark-500" />

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-meristem-grey-600 dark:text-dark-200">
            You will receive
          </span>
          <span className="text-sm font-semibold text-msbl-green-400 dark:text-dark-green-100">
            ₦{formatCurrency(netAmount)}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-3 rounded-md border border-error/20 bg-error/5 px-4 py-3 dark:border-error/30 dark:bg-error/10">
          <WalletMinimal className="size-5 text-error" />
          <div>
            <p className="text-sm font-medium text-meristem-grey-500 dark:text-dark-100">
              NGN Wallet
            </p>
            <p className="text-xs text-meristem-grey-300 dark:text-dark-200">
              Funds will be credited here
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Button
            onClick={handlePlaceOrder}
            className="h-12 w-full rounded-xl bg-error text-sm font-medium text-white hover:bg-error/90"
          >
            Confirm Sell Order
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="h-12 w-full rounded-xl border-meristem-grey-200 text-sm font-medium text-meristem-grey-500 hover:bg-meristem-grey-75 dark:border-dark-400 dark:text-dark-100 dark:hover:bg-dark-600"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
