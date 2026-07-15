"use client";

import { Button } from "@/components/ui/button";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import type { TripRecord } from "@/data/travel-mock-data";
import { formatNaira } from "@/components/dashboard/lifestyle/lifestyle-utils";

interface TripDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip: TripRecord | null;
}

export function TripDetailsDialog({ open, onOpenChange, trip }: TripDetailsDialogProps) {
  if (!trip) return null;

  const lineItems =
    trip.type === "flight"
      ? [
          { label: "Flights x 1 Traveller", value: formatNaira(5_906_178) },
          { label: "Flights x 1 Traveller", value: formatNaira(5_906_178) },
          { label: "Taxes", value: formatNaira(1_790_250) },
          { label: "Discount", value: formatNaira(1_790_250) },
          { label: "Payment Ref", value: `Ref: #${trip.bookingId}` },
        ]
      : [
          { label: "1 Room(s) x 4 nights", value: formatNaira(1_790_250) },
          { label: "Service Fee", value: formatNaira(1_790_250) },
          { label: "Taxes and Fees", value: formatNaira(0) },
          { label: "Payment Ref", value: `Ref: #${trip.bookingId}` },
        ];

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent>
        <SideDialogHeader showBack={false} showClose onClose={() => onOpenChange(false)}>
          <></>
        </SideDialogHeader>
        <SideDialogBody>
          <div className="space-y-6">
            <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">{trip.title}</h2>

            <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 px-4 dark:divide-dark-500 dark:border-dark-500">
              {lineItems.map((item, index) => (
                <div key={`${item.label}-${index}`} className="flex items-center justify-between gap-4 py-3">
                  <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{item.label}</span>
                  <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
              >
                Download Ticket
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-12 w-full rounded-lg border-error text-sm font-medium text-error hover:bg-error/5"
              >
                Cancel booking
              </Button>
            </div>
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
