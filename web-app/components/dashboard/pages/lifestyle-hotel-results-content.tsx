"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOTEL_OFFERS } from "@/data/travel-mock-data";
import { useTravelStore } from "@/store/travel-store";
import { formatNaira } from "@/components/dashboard/lifestyle/lifestyle-utils";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import { cn } from "@/lib/utils";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

const FILTERS = ["Price", "Cheapest", "Rating 4.5+", "Luxury"] as const;

export function LifestyleHotelResultsContent() {
  const pathname = usePathname();
  const router = useRouter();
  const prefix = getSubsidiaryPrefix(pathname);
  const hotelSearch = useTravelStore((s) => s.hotelSearch);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Cheapest");

  return (
    <motion.div
      className="mx-auto w-full max-w-5xl space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <p className="text-sm text-meristem-grey-400 dark:text-dark-200">
          {hotelSearch?.checkIn ?? "Oct 12"} - {hotelSearch?.checkOut ?? "Oct 15"}
        </p>
        <h1 className="text-lg font-medium text-meristem-grey-700 dark:text-white">
          {HOTEL_OFFERS.length} Properties in {hotelSearch?.destination ?? "Lagos"} Nigeria
        </h1>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <p className="mb-2 text-sm font-medium text-meristem-grey-700 dark:text-white">Filter</p>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                filter === item
                  ? "border-msbl-green-750 bg-msbl-green-25 text-msbl-green-750 dark:border-msbl-green dark:bg-msbl-green/10 dark:text-msbl-green"
                  : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {HOTEL_OFFERS.map((hotel) => (
          <div key={hotel.id} className="overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-500">
            <div className="relative h-40 w-full">
              <Image src="/images/ikeja-hotel.png" alt={hotel.name} fill className="object-cover" />
            </div>
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{hotel.name}</p>
                <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-meristem-grey-700 dark:text-white">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {hotel.rating}
                </span>
              </div>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{hotel.location}</p>
              <div className="flex items-end justify-between pt-1">
                <div>
                  <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">
                    {formatNaira(hotel.pricePerNight)}
                    <span className="text-xs font-normal text-meristem-grey-400 dark:text-dark-200"> / Night</span>
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Total {formatNaira(hotel.pricePerNight * hotel.nights)} ({hotel.nights} nights)
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => router.push(`${prefix}/lifestyle/travel/hotels/${hotel.id}`)}
                  className="h-9 rounded-lg bg-meristem-grey-700 px-4 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
                >
                  View Deal
                </Button>
              </div>
            </div>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}
