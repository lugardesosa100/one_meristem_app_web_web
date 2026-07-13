"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { BankAccountDetail } from "@/lib/types/wallet";

interface PortfolioFundAccountCardProps {
  portfolioTabs: readonly string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  bankAccountDetails: BankAccountDetail[];
}

export function PortfolioFundAccountCard({
  portfolioTabs,
  activeTab,
  onTabChange,
  bankAccountDetails,
}: PortfolioFundAccountCardProps) {
  const [copied, setCopied] = useState(false);
  const account = bankAccountDetails[0];

  const handleCopy = async () => {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      toast.success("Account details copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="rounded-2xl border border-meristem-grey-150 p-5 dark:border-dark-500">
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-meristem-grey-800 dark:text-white">Fund Account</h3>
        <Select value={activeTab} onValueChange={onTabChange}>
          <SelectTrigger
            size="sm"
            className="h-auto w-fit gap-1 border-none bg-transparent p-0 text-xs font-medium text-meristem-grey-500 shadow-none hover:bg-transparent focus-visible:ring-0 dark:text-meristem-grey-200"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {portfolioTabs.map((tab) => (
              <SelectItem key={tab} value={tab}>
                {tab}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!account ? (
        <p className="mt-4 text-sm text-meristem-grey-400 dark:text-dark-200">No funding source found.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Acc. number</p>
            <p className="mt-1 text-sm font-medium text-meristem-grey-800 dark:text-white">
              {account.accountNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Bank name</p>
            <p className="mt-1 text-sm font-medium text-meristem-grey-800 dark:text-white">
              {account.bankName}
            </p>
          </div>
          <div>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Account Name</p>
            <p className="mt-1 truncate text-sm font-medium text-meristem-grey-800 dark:text-white">
              {account.accountName}
            </p>
          </div>
          <div className="flex items-start justify-end">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCopy}
              className="gap-1.5 rounded-lg border-meristem-grey-200 text-xs font-medium text-meristem-grey-700 dark:border-dark-400 dark:text-dark-100"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              Copy details
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
