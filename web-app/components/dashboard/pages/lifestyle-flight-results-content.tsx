"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { TravelBreadcrumb } from "@/components/dashboard/lifestyle/travel/travel-breadcrumb";
import { FlightDetailsDialog } from "@/components/dashboard/lifestyle/travel/flight-details-dialog";
import { CITY_OPTIONS, FLIGHT_OFFERS, type FlightOffer } from "@/data/travel-mock-data";
import { useTravelStore } from "@/store/travel-store";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import { formatNaira } from "@/components/dashboard/lifestyle/lifestyle-utils";
import { cn } from "@/lib/utils";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

function cityLabel(code: string): string {
  return CITY_OPTIONS.find((c) => c.code === code)?.city ?? code;
}

const FILTERS = ["All", "Cheapest", "Fastest", "Earliest"] as const;

export function LifestyleFlightResultsContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const flightSearch = useTravelStore((s) => s.flightSearch);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selectedFlight, setSelectedFlight] = useState<FlightOffer | null>(null);

  const fromLabel = flightSearch ? cityLabel(flightSearch.fromCity) : "Lagos";
  const toLabel = flightSearch ? cityLabel(flightSearch.toCity) : "London";

  const flights = useMemo(() => {
    const list = [...FLIGHT_OFFERS];
    if (filter === "Cheapest") return list.sort((a, b) => a.price - b.price);
    if (filter === "Fastest") return list.filter((f) => f.stopsLabel === "Direct").concat(list.filter((f) => f.stopsLabel !== "Direct"));
    if (filter === "Earliest") return list;
    return list;
  }, [filter]);

  return (
    <motion.div
      className="mx-auto w-full max-w-4xl space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <TravelBreadcrumb homeHref={prefix} trail={["Flights"]} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h1 className="text-lg font-medium text-meristem-grey-700 dark:text-white">
          {fromLabel} to {toLabel}
        </h1>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          {(flightSearch?.travelers.adults ?? 1) +
            (flightSearch?.travelers.children ?? 0) +
            (flightSearch?.travelers.infants ?? 0)}{" "}
          passenger &middot; {flightSearch?.departureDate ?? "Mar 12, 2026"}
        </p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex flex-wrap gap-2">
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
      </motion.div>

      <motion.div variants={contentFadeIn} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {flights.map((flight) => (
          <div key={flight.id} className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: flight.airlineColor }}
                >
                  {flight.airlineMark}
                </span>
                <div>
                  <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{flight.airline}</p>
                  <span className="mt-0.5 inline-block rounded-full border border-meristem-grey-200 px-2 py-0.5 text-[11px] font-medium text-meristem-grey-500 dark:border-dark-400 dark:text-dark-200">
                    {flight.cabinClass} &middot; {flight.classCode}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">
                  {formatNaira(flight.price)}
                </p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">1 person</p>
              </div>
            </div>

            <div className="my-4 flex items-center justify-between">
              <div className="text-left">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{flight.outbound.from.time}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{flight.outbound.from.code}</p>
              </div>
              <div className="flex flex-1 flex-col items-center px-3">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">{flight.duration}</span>
                <span className="my-1 h-px w-full bg-meristem-grey-200 dark:bg-dark-500" />
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">{flight.stopsLabel}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{flight.inbound.to.time}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{flight.inbound.to.code}</p>
              </div>
            </div>

            <p className="mb-3 text-xs text-meristem-grey-400 dark:text-dark-200">
              Depart: {flight.outbound.from.time} AM &middot; {flight.airline}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedFlight(flight)}
                className="h-10 rounded-lg border-meristem-grey-200 text-sm font-medium dark:border-dark-400"
              >
                View Details
              </Button>
              <Button
                type="button"
                onClick={() => setSelectedFlight(flight)}
                className="h-10 rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
              >
                Book now
              </Button>
            </div>
          </div>
        ))}
      </motion.div>

      <FlightDetailsDialog
        open={!!selectedFlight}
        onOpenChange={(open) => !open && setSelectedFlight(null)}
        flight={selectedFlight}
        fromLabel={fromLabel}
        toLabel={toLabel}
      />
    </motion.div>
  );
}
