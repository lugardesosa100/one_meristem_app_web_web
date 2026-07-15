"use client";

import { useState } from "react";
import Image from "next/image";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { CautionIcon } from "@/components/svgs";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { Button } from "@/components/ui/button";
import type { BankAccountDetail } from "@/lib/types/wallet";

/** Map bank codes/names to logo images in public/images/ */
const BANK_LOGOS: Record<string, string> = {
  sterling: "/images/sterling-logo.png",
  sterlingbank: "/images/sterling-logo.png",
  "sterling bank": "/images/sterling-logo.png",
  moniepoint: "/images/moniepoint-logo.png",
  "moniepoint mfb": "/images/moniepoint-logo.png",
  opay: "/images/opay-logo.png",
  vfd: "/images/vfd-logo.png",
  "vfd mfb": "/images/vfd-logo.png",
  wema: "/images/wema-bank-logo.jpg",
  "wema bank": "/images/wema-bank-logo.jpg",
  fcmb: "/images/fcmb-bank-logo.jpg",
  gtco: "/images/gtco-logo.jpg",
  uba: "/images/uba-logo.svg",
  zenith: "/images/zenith-logo.png",
  stanbic: "/images/stanbic-logo.jpg",
  "unity bank": "/images/unity-bank-logo.jpg",
};

function getBankLogo(bankName: string, bankCode: string): string {
  const nameKey = bankName.toLowerCase();
  if (BANK_LOGOS[nameKey]) return BANK_LOGOS[nameKey];

  // Try partial match
  for (const [key, logo] of Object.entries(BANK_LOGOS)) {
    if (nameKey.includes(key) || key.includes(nameKey)) return logo;
  }

  const codeKey = bankCode.toLowerCase();
  if (BANK_LOGOS[codeKey]) return BANK_LOGOS[codeKey];

  return "/images/building-icon.svg";
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Account number copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="shrink-0 rounded-md p-1 text-meristem-grey-400 transition-colors hover:bg-neutral-100 hover:text-meristem-grey-600 dark:hover:bg-dark-400"
    >
      {copied ? (
        <Check className="size-4 text-meristem-green" />
      ) : (
        <Copy className="size-4" />
      )}
    </button>
  );
}

interface FundNairaWalletDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bankAccountDetails?: BankAccountDetail[];
}

export function FundNairaWalletDialog({
  open,
  onOpenChange,
  bankAccountDetails = [],
}: FundNairaWalletDialogProps) {
  const handleClose = () => {
    onOpenChange(false);
  };

  const handleTransferMade = () => {
    toast.success("Transfer confirmation received", {
      description: "Your wallet will be updated once the transfer is confirmed.",
    });
    onOpenChange(false);
  };

  return (
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent>
        <SideDialogHeader showBack showClose={false}>
          <SideDialogTitle className="text-lg sm:text-xl font-medium text-meristem-grey-650 dark:text-white">
            Fund your Naira Wallet
          </SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody className="space-y-4">
          {/* Warning Banner */}
          <div className="flex gap-3 rounded-xl bg-error-75 px-4 py-3 dark:bg-red-950/30">
            <CautionIcon size={18} color="#FF0000" className="mt-1 shrink-0" />
            <p className="text-xs leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-425">
              Transfers from accounts that do not carry your name could be
              returned to the sender and incur a ₦20 transfer fee
            </p>
          </div>

          {/* Virtual Account Cards */}
          <div className="space-y-3">
            {bankAccountDetails.map((account, index) => (
              <div
                key={`${account.bankCode}-${account.accountNumber}-${index}`}
                className="flex items-center gap-3 rounded-xl border border-meristem-grey-175 px-4 py-3.5 dark:border-dark-300"
              >
                {/* Bank Logo */}
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                  <Image
                    src={getBankLogo(account.bankName, account.bankCode)}
                    alt={account.bankName}
                    width={40}
                    height={40}
                    className="size-10 rounded-full object-cover"
                  />
                </div>

                {/* Bank Info */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-light text-meristem-grey-975 dark:text-white">
                    {account.bankName}
                  </p>
                  <p className="text-sm text-meristem-grey-425 dark:text-meristem-grey-500">
                    {account.accountName}
                  </p>
                </div>

                {/* Account Number + Copy */}
                <div className="flex flex-col items-end gap-0.5">
                  <span className="text-sm font-normal tabular-nums text-meristem-grey-425 dark:text-white">
                    {account.accountNumber}
                  </span>
                  <CopyButton text={account.accountNumber} />
                </div>
              </div>
            ))}
          </div>
        </SideDialogBody>

        <SideDialogFooter>
          <Button
            type="button"
            onClick={handleTransferMade}
            className="w-full rounded-xl bg-meristem-grey-900 py-6 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-white dark:text-meristem-grey-900 dark:hover:bg-neutral-200"
          >
            I have made the transfer
          </Button>
        </SideDialogFooter>
      </SideDialogContent>
    </SideDialog>
  );
}
