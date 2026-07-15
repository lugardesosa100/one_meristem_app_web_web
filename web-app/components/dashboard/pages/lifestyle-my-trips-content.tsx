"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Plane, Hotel as HotelIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { TripDetailsDialog } from "@/components/dashboard/lifestyle/travel/trip-details-dialog";
import { MOCK_TRIPS, type TripRecord } from "@/data/travel-mock-data";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import { cn } from "@/lib/utils";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

type Tab = "Upcoming" | "Past";

export function LifestyleMyTripsContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const [tab, setTab] = useState<Tab>("Upcoming");
  const [selectedTrip, setSelectedTrip] = useState<TripRecord | null>(null);

  const trips = tab === "Upcoming" ? MOCK_TRIPS : [];

  return (
    <motion.div
      className="mx-auto w-full max-w-4xl space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="My trips" fallbackHref={`${prefix}/lifestyle/travel`} />
        <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
          Book flights and hotels in minutes
        </p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex gap-1 rounded-lg bg-meristem-grey-75 p-1 dark:bg-dark-600 sm:w-fit">
        {(["Upcoming", "Past"] as Tab[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "flex-1 rounded-md px-6 py-2 text-sm font-medium transition-colors sm:flex-none",
              tab === item
                ? "bg-white text-meristem-grey-700 shadow-sm dark:bg-dark-700 dark:text-white"
                : "text-meristem-grey-400 dark:text-dark-200"
            )}
          >
            {item}
          </button>
        ))}
      </motion.div>

      {trips.length === 0 ? (
        <motion.div variants={contentFadeIn} className="flex flex-col items-center justify-center py-16">
          <p className="text-sm text-meristem-grey-400 dark:text-dark-200">No {tab.toLowerCase()} trips yet.</p>
        </motion.div>
      ) : (
        <motion.div variants={contentFadeIn} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => {
            const Icon = trip.type === "flight" ? Plane : HotelIcon;
            return (
              <div key={trip.id} className="overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-500">
                <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-[#1c2b4a] via-[#3a5a8c] to-[#f4a56b]">
                  <Icon className="size-8 text-white/80" />
                </div>
                <div className="space-y-2 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{trip.title}</p>
                    <span className="rounded-full bg-msbl-green-25 px-2 py-0.5 text-[11px] font-medium text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green">
                      {trip.status}
                    </span>
                  </div>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    {trip.dateRange} &middot; Ref: #{trip.bookingId}
                  </p>
                  {trip.fromCode && trip.toCode && (
                    <div className="flex items-center justify-between text-xs text-meristem-grey-500 dark:text-dark-100">
                      <span>Departure {trip.fromCode}</span>
                      <Plane className="size-3.5 rotate-90 text-msbl-green-750 dark:text-msbl-green" />
                      <span>Arrival {trip.toCode}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedTrip(trip)}
                      className="h-9 rounded-lg border-meristem-grey-200 text-sm font-medium dark:border-dark-400"
                    >
                      View Details
                    </Button>
                    <Button
                      type="button"
                      className="h-9 rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
                    >
                      Download Ticket
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      <TripDetailsDialog open={!!selectedTrip} onOpenChange={(open) => !open && setSelectedTrip(null)} trip={selectedTrip} />
    </motion.div>
  );
}
