"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion } from "motion/react";
import { Wifi, Waves, Sparkles, Utensils, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TravelBreadcrumb } from "@/components/dashboard/lifestyle/travel/travel-breadcrumb";
import { GuestDetailsDialog } from "@/components/dashboard/lifestyle/travel/guest-details-dialog";
import { HOTEL_ABOUT, HOTEL_AMENITIES, HOTEL_OFFERS, HOTEL_ROOMS, type RoomOption } from "@/data/travel-mock-data";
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

const TABS = ["Overview", "About", "Rooms"] as const;
const ROOM_FILTERS = ["All Rooms", "1 Bed", "With A View", "Suite"] as const;
const AMENITY_ICONS = [Wifi, Waves, Sparkles, Utensils];

interface LifestyleHotelDetailsContentProps {
  hotelId: string;
}

export function LifestyleHotelDetailsContent({ hotelId }: LifestyleHotelDetailsContentProps) {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const hotelSearch = useTravelStore((s) => s.hotelSearch);
  const setSelectedHotel = useTravelStore((s) => s.setSelectedHotel);
  const setSelectedRoom = useTravelStore((s) => s.setSelectedRoom);

  const hotel = HOTEL_OFFERS.find((h) => h.id === hotelId) ?? HOTEL_OFFERS[0];
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Overview");
  const [roomFilter, setRoomFilter] = useState<(typeof ROOM_FILTERS)[number]>("1 Bed");
  const [guestDialogRoom, setGuestDialogRoom] = useState<RoomOption | null>(null);

  const handleSelectRoom = (room: RoomOption) => {
    setSelectedHotel(hotel);
    setSelectedRoom(room);
    setGuestDialogRoom(room);
  };

  return (
    <motion.div className="mx-auto w-full max-w-5xl space-y-6" initial="initial" animate="animate" variants={staggerChildren}>
      <motion.div variants={contentFadeIn}>
        <TravelBreadcrumb homeHref={prefix} trail={["Hotels", "Nigeria", "Lagos", hotel.name]} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h1 className="text-lg font-medium text-meristem-grey-700 dark:text-white">{hotel.name}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          <MapPin className="size-3.5" />
          {hotel.location}
        </p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="grid grid-cols-3 gap-4">
        <div className="relative col-span-2 h-72 overflow-hidden rounded-xl">
          <Image src="/images/ikeja-hotel.png" alt={hotel.name} fill className="object-cover" />
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-medium text-meristem-grey-700 shadow">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {hotel.rating}
          </span>
        </div>
        <div className="col-span-1 grid grid-rows-2 gap-4">
          <div className="relative overflow-hidden rounded-xl bg-meristem-grey-100 dark:bg-dark-600" />
          <div className="relative overflow-hidden rounded-xl bg-meristem-grey-100 dark:bg-dark-600">
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-medium text-white">
              +12 photos
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex gap-6 border-b border-meristem-grey-150 dark:border-dark-500">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={cn(
              "pb-3 text-sm font-medium transition-colors",
              activeTab === tab
                ? "border-b-2 border-msbl-green-750 text-msbl-green-750 dark:border-msbl-green dark:text-msbl-green"
                : "text-meristem-grey-400 dark:text-dark-200"
            )}
          >
            {tab}
          </button>
        ))}
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex flex-wrap gap-2">
        {HOTEL_AMENITIES.map((amenity, index) => {
          const Icon = AMENITY_ICONS[index % AMENITY_ICONS.length];
          return (
            <span
              key={amenity}
              className="flex items-center gap-2 rounded-full border border-meristem-grey-150 px-3 py-1.5 text-xs font-medium text-meristem-grey-600 dark:border-dark-500 dark:text-dark-100"
            >
              <Icon className="size-3.5" />
              {amenity}
            </span>
          );
        })}
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <p className="mb-1 text-sm font-medium text-meristem-grey-700 dark:text-white">About this stay</p>
        <p className="text-sm leading-relaxed text-meristem-grey-500 dark:text-dark-200">{HOTEL_ABOUT}</p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="space-y-3">
        <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Select Room</p>
        <div className="flex flex-wrap gap-2">
          {ROOM_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRoomFilter(item)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                roomFilter === item
                  ? "border-msbl-green-750 text-msbl-green-750 dark:border-msbl-green dark:text-msbl-green"
                  : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200"
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOTEL_ROOMS.map((room) => (
            <div key={room.id} className="overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-500">
              <div className="relative h-36 w-full">
                <Image src="/images/ikeja-hotel.png" alt={room.name} fill className="object-cover" />
              </div>
              <div className="space-y-1.5 p-4">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{room.name}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  {room.bedType} &middot; {room.size} &middot; Private Balcony
                </p>
                {room.freeCancellation && (
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Free cancellation</p>
                )}
                <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">
                  {formatNaira(room.pricePerNight)}
                  <span className="text-xs font-normal text-meristem-grey-400 dark:text-dark-200"> / Night</span>
                </p>
                <Button
                  type="button"
                  onClick={() => handleSelectRoom(room)}
                  className="h-9 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
                >
                  Select
                </Button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <GuestDetailsDialog
        open={!!guestDialogRoom}
        onOpenChange={(open) => !open && setGuestDialogRoom(null)}
        hotel={hotel}
        room={guestDialogRoom}
        checkIn={hotelSearch?.checkIn ?? "Jun 4, 2026"}
        checkOut={hotelSearch?.checkOut ?? "Jun 8, 2026"}
        guestCount={Math.max(1, hotelSearch?.guests ?? 1)}
      />
    </motion.div>
  );
}
