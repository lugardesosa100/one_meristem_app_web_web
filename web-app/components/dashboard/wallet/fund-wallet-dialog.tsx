"use client";

import { ChevronRight, Smartphone, CreditCard, ArrowLeftRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatNumber } from "@/lib/utils";

interface FundingOption {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: string;
  walletBalance?: { label: string; amount: string };
  onClick?: () => void;
}

function FundingOptionCard({ option }: { option: FundingOption }) {
  return (
    <button
      type="button"
      onClick={option.onClick}
      className="w-full rounded-xl bg-meristem-grey-350 border border-meristem-grey-175 p-4 text-left transition-colors hover:bg-neutral-50 dark:border-dark-300 dark:hover:bg-dark-500"
    >
      <div className="flex items-center gap-3">
        {/* Icon */}
        <div className="flex size-10 shrink-0 items-center bg-white justify-center rounded-full border border-meristem-grey-150 dark:border-dark-300">
          {option.icon}
        </div>

        {/* Text */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[13px] sm:text-sm font-normal text-meristem-grey-900 dark:text-white">
              {option.title}
            </span>
            {option.badge && (
              <span className="rounded-full bg-msbl-green-25 px-2 py-0.5 text-[10px] font-medium text-msbl-green-750">
                {option.badge}
              </span>
            )}
          </div>
          <p className="text-[11px] sm:text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
            {option.subtitle}
          </p>
        </div>

        {/* Chevron */}
        <ChevronRight className="size-5 shrink-0 text-meristem-grey-400" />
      </div>

      {/* Wallet Balance Row (for USD funding source) */}
      {option.walletBalance && (
        <div className="mt-3 flex items-center justify-between bg-neutral-400 rounded-lg border border-meristem-grey-150 px-3 py-2.5 dark:border-dark-300">
          <span className="text-xs font-normal text-meristem-grey-425 dark:text-meristem-grey-500">
            {option.walletBalance.label}
          </span>
          <span className="text-xs font-normal text-meristem-grey-650 dark:text-white">
            {option.walletBalance.amount}
          </span>
        </div>
      )}
    </button>
  );
}

interface FundWalletDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currency: "NGN" | "USD";
  ngnBalance: number;
  onFundNairaWallet?: () => void;
}

export function FundWalletDialog({
  open,
  onOpenChange,
  currency,
  ngnBalance,
  onFundNairaWallet,
}: FundWalletDialogProps) {
  const isNGN = currency === "NGN";

  const ngnOptions: FundingOption[] = [
    {
      icon: <Smartphone className="size-5 text-msbl-green-75" />,
      title: "Fund your Naira Wallet",
      subtitle: "Instant transfer into your virtual account",
      onClick: () => {
        onFundNairaWallet?.();
      },
    },
    {
      icon: <CreditCard className="size-5 text-msbl-green-75" />,
      title: "Fund with Bank Card",
      subtitle: "You will be charged from your bank card",
      onClick: () => {
        // TODO: Navigate to fund via bank card flow
      },
    },
  ];

  const usdOptions: FundingOption[] = [
    {
      icon: <CreditCard className="size-5 text-msbl-green-75" />,
      title: "Naira wallet",
      subtitle: "Fund with money from your Naira Wallet",
      badge: "Free",
      walletBalance: {
        label: "Wallet Balance",
        amount: `₦${formatNumber(ngnBalance)}`,
      },
      onClick: () => {
        // TODO: Navigate to fund from naira wallet flow
      },
    },
    {
      icon: <ArrowLeftRight className="size-5 text-msbl-green-75" />,
      title: "Wire Transfer",
      subtitle: "Fund your wallet via a wire transfer",
      onClick: () => {
        // TODO: Navigate to wire transfer flow
      },
    },
  ];

  const options = isNGN ? ngnOptions : usdOptions;
  const title = isNGN ? "Select a top up source" : "Select a funding source";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="gap-5 rounded-2xl border-none p-6 shadow-xl sm:max-w-[420px]"
        closeButtonClassName="rounded-full bg-neutral-100 p-2 opacity-100 dark:bg-dark-400 [&_svg]:size-5"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-normal mt-2 text-meristem-grey-650 dark:text-white">
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Choose how you want to fund your wallet
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          {options.map((option) => (
            <FundingOptionCard key={option.title} option={option} />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
