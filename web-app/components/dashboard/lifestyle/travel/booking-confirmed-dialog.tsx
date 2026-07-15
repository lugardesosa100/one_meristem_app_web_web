"use client";

import { CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface BookingConfirmedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
  title: string;
  badge: string;
  dateLabel: string;
  onGoToTrips: () => void;
}

export function BookingConfirmedDialog({
  open,
  onOpenChange,
  bookingId,
  title,
  badge,
  dateLabel,
  onGoToTrips,
}: BookingConfirmedDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm gap-0 rounded-2xl border-none p-6 text-center shadow-xl" showCloseButton={false}>
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-msbl-green-25 dark:bg-msbl-green/10">
          <CheckCircle2 className="size-9 text-msbl-green-750 dark:text-msbl-green" strokeWidth={2.5} />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-meristem-grey-700 dark:text-white">Booking confirmed</h2>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Your ticket has been issued successfully
        </p>

        <div className="mt-6 divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 px-4 text-left dark:divide-dark-500 dark:border-dark-500">
          <div className="flex items-center justify-between py-3">
            <span className="text-sm text-meristem-grey-400 dark:text-dark-200">Booking ID</span>
            <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{bookingId}</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{title}</p>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{dateLabel}</p>
            </div>
            <span className="rounded-full border border-meristem-grey-200 px-2.5 py-1 text-xs font-medium text-meristem-grey-600 dark:border-dark-400 dark:text-dark-100">
              {badge}
            </span>
          </div>
        </div>

        <Button
          onClick={onGoToTrips}
          className="mt-6 h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          Go to My Trips
        </Button>
      </DialogContent>
    </Dialog>
  );
}
