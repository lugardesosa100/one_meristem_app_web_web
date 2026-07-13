"use client";

import { useState } from "react";
import Image from "next/image";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const REFERRAL_DISMISSED_KEY = "one-meristem-referral-dismissed";

export function hasReferralDialogBeenDismissed() {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(REFERRAL_DISMISSED_KEY) === "true";
}

interface ShareReferralDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referralCode: string;
}

export function ShareReferralDialog({ open, onOpenChange, referralCode }: ShareReferralDialogProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [copied, setCopied] = useState(false);
  const inviteLink = `onemeristem.app/invite/${referralCode}`;

  const persistDismissal = () => {
    if (dontShowAgain) {
      window.localStorage.setItem(REFERRAL_DISMISSED_KEY, "true");
    }
  };

  const handleClose = () => {
    persistDismissal();
    onOpenChange(false);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success("Referral code copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleShareLink = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ url: `https://${inviteLink}` });
      } else {
        await navigator.clipboard.writeText(`https://${inviteLink}`);
        toast.success("Invite link copied");
      }
    } catch {
      // user cancelled share sheet — no action needed
    }
    persistDismissal();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(next) : handleClose())}>
      <DialogContent className="sm:max-w-[420px] rounded-2xl p-6 text-center">
        <div className="mx-auto flex items-center justify-center">
          <Image src="/svgs/profile-user.svg" alt="" width={73} height={60} />
        </div>
        <DialogTitle className="mt-4 text-xl font-semibold text-meristem-grey-700 dark:text-white">
          Share One Meristem with friends.
        </DialogTitle>
        <p className="mt-2 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Invite friends and family to start investing smarter with One Meristem.
        </p>

        <div className="p-4 bg-meristem-grey-75 rounded-xl border border-transparent dark:bg-dark-600 dark:border-dark-400">
          <button
            type="button"
            onClick={handleCopyCode}
            className="mt-5 flex w-full flex-col items-center gap-0.5 rounded-xl border border-dashed border-meristem-grey-200 py-4 dark:border-dark-400"
          >
            <span className="text-lg font-semibold text-meristem-grey-700 dark:text-white">
              {referralCode}
            </span>
            <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
              {copied ? "Copied!" : "Tap to copy code"}
            </span>
          </button>

          <div className="mt-3 flex bg-neutral-150 items-center justify-between rounded-lg border border-meristem-grey-150 px-4 py-3 dark:border-dark-500">
            <span className="truncate text-sm text-meristem-grey-500 dark:text-meristem-grey-200">
              {inviteLink}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-meristem-grey-500 dark:text-meristem-grey-200"
            >
              Copy link {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            </button>
          </div>

          <Button
            onClick={handleShareLink}
            className="h-12 w-full mt-4 rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90"
          >
            Share link
          </Button>

        </div>

        <div className="mt-1 space-y-2">


          <label className="flex items-center justify-center gap-2 py-1 text-sm text-meristem-grey-500 dark:text-meristem-grey-200">
            <Checkbox checked={dontShowAgain} onCheckedChange={(checked) => setDontShowAgain(!!checked)} />
            Don&apos;t show this again
          </label>

          <Button
            onClick={handleClose}
            variant="outline"
            className="h-12 w-full rounded-lg border-neutral-350 text-sm font-medium text-meristem-grey-700 dark:border-dark-400 dark:text-dark-100"
          >
            Close for now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
