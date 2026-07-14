"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Plane, Hotel } from "lucide-react";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { FlightSearchDialog } from "@/components/dashboard/lifestyle/travel/flight-search-dialog";
import { HotelSearchDialog } from "@/components/dashboard/lifestyle/travel/hotel-search-dialog";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

export function LifestyleTravelContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const [flightSearchOpen, setFlightSearchOpen] = useState(false);
  const [hotelSearchOpen, setHotelSearchOpen] = useState(false);

  return (
    <motion.div
      className="mx-auto w-full max-w-2xl space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Plan your trip" fallbackHref={prefix} />
        <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
          Book flights and hotels in minutes
        </p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setFlightSearchOpen(true)}
          className="group relative h-44 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1c2b4a] via-[#3a5a8c] to-[#f4a56b] text-left"
        >
          <div className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" />
          <Plane className="absolute right-4 top-4 size-8 text-white/70" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-base font-medium text-white">Flights</p>
            <p className="text-sm text-white/80">120+ airlines available</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setHotelSearchOpen(true)}
          className="group relative h-44 overflow-hidden rounded-2xl bg-gradient-to-br from-[#2b2b2b] via-[#4a4a4a] to-[#8a8a8a] text-left"
        >
          <div className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" />
          <Hotel className="absolute right-4 top-4 size-8 text-white/70" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-base font-medium text-white">Hotels</p>
            <p className="text-sm text-white/80">Find stays that match your budget</p>
          </div>
        </button>
      </motion.div>

      <FlightSearchDialog open={flightSearchOpen} onOpenChange={setFlightSearchOpen} />
      <HotelSearchDialog open={hotelSearchOpen} onOpenChange={setHotelSearchOpen} />
    </motion.div>
  );
}
