"use client";

import { useState } from "react";
import Image from "next/image";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FundNairaWalletDialog } from "@/components/dashboard/wallet/fund-naira-wallet-dialog";
import type { BankAccountDetail } from "@/lib/types/wallet";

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
      {copied ? <Check className="size-4 text-meristem-green" /> : <Copy className="size-4" />}
    </button>
  );
}

interface FundWalletSummaryCardProps {
  bankAccountDetails: BankAccountDetail[];
}

export function FundWalletSummaryCard({ bankAccountDetails }: FundWalletSummaryCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-meristem-grey-150 p-5 dark:border-dark-500">
      <h3 className="text-sm text-meristem-grey-800 dark:text-white">Fund your Naira Wallet</h3>

      <div className="mt-4 space-y-3">
        {bankAccountDetails.length === 0 ? (
          <p className="text-sm text-meristem-grey-400 dark:text-dark-200">No funding source found.</p>
        ) : (
          bankAccountDetails.slice(0, 2).map((account, index) => (
            <div
              key={`${account.bankCode}-${account.accountNumber}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-neutral-350 px-4 py-3.5 bg-meristem-grey-75  dark:bg-dark-700 dark:border-dark-300"
            >
              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <Image
                  src={getBankLogo(account.bankName, account.bankCode)}
                  alt={account.bankName}
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-light text-meristem-grey-975 dark:text-white">
                  {account.bankName}
                </p>
                <p className="truncate text-sm font-medium text-dark-250 dark:text-meristem-grey-500">
                  {account.accountName}
                </p>
              </div>

              <div className="flex flex-col items-end gap-0.5">
                <span className="text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                  Acc. number
                </span>
                <span className="text-sm font-normal tabular-nums text-meristem-grey-425 dark:text-white">
                  <span className="tabular-nums text-dark-250">
                    {account.accountNumber}
                  </span>
                  <CopyButton text={account.accountNumber} />
                </span>
                
              </div>
            </div>
          ))
        )}
      </div>

      <Button
        type="button"
        onClick={() => setDialogOpen(true)}
        variant="outline"
        className="mt-4 w-full rounded-xl border-meristem-grey-200 py-5 text-sm font-medium text-meristem-grey-700 hover:bg-meristem-grey-75 dark:border-dark-400 dark:text-dark-100 dark:hover:bg-dark-600"
      >
        View All funding Source
      </Button>

      <FundNairaWalletDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        bankAccountDetails={bankAccountDetails}
      />
    </div>
  );
}
