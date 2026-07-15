"use client";

import Image from "next/image";
import type { MyOfferRecord } from "@/data/my-offers-mock-data";

interface MyOfferCardProps {
  offer: MyOfferRecord;
  onViewDetails: () => void;
  onAddUnits: () => void;
}

export function MyOfferCard({ offer, onViewDetails, onAddUnits }: MyOfferCardProps) {
  return (
    <div className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
            <Image
              src={offer.logo}
              alt={offer.symbol}
              width={36}
              height={36}
              className="size-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">{offer.symbol}</p>
            <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">Public Offer</p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
            {offer.units.toLocaleString()} units
          </p>
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
            ₦{offer.valuePaid.toLocaleString("en-NG")}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onViewDetails}
          className="h-10 rounded-lg border border-meristem-grey-150 text-sm font-medium text-meristem-grey-700 transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:text-white dark:hover:bg-dark-600"
        >
          View Details
        </button>
        <button
          type="button"
          onClick={onAddUnits}
          className="h-10 rounded-lg bg-meristem-grey-700 text-sm font-medium text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          Add Units
        </button>
      </div>
    </div>
  );
}
