"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { TravelDateField } from "./travel-date-field";
import { CITY_OPTIONS } from "@/data/travel-mock-data";
import { useTravelStore } from "@/store/travel-store";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6];
const ROOM_OPTIONS = [1, 2, 3, 4];

interface HotelSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HotelSearchDialog({ open, onOpenChange }: HotelSearchDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const setHotelSearch = useTravelStore((s) => s.setHotelSearch);

  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState<Date | undefined>();
  const [checkOut, setCheckOut] = useState<Date | undefined>();
  const [guests, setGuests] = useState("1");
  const [rooms, setRooms] = useState("1");

  const isValid = destination && checkIn && checkOut;

  const handleSearch = () => {
    if (!isValid) return;
    setHotelSearch({
      destination,
      checkIn: checkIn ? format(checkIn, "MMM d, yyyy") : "",
      checkOut: checkOut ? format(checkOut, "MMM d, yyyy") : "",
      guests: Number(guests),
      rooms: Number(rooms),
    });
    onOpenChange(false);
    router.push(`${prefix}/lifestyle/travel/hotels/results`);
  };

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent>
        <SideDialogHeader showBack={false} showClose onClose={() => onOpenChange(false)}>
          <></>
        </SideDialogHeader>
        <SideDialogBody>
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Find a stay</h2>
              <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
                Find the best flight deals across 400+ airlines worldwide.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Destination</label>
              <Select value={destination} onValueChange={setDestination}>
                <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-meristem-grey-300" />
                    <SelectValue placeholder="Destination" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {CITY_OPTIONS.map((option) => (
                    <SelectItem key={option.code} value={option.city}>
                      {option.city}, {option.code === "LOS" ? "Nigeria" : option.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <TravelDateField label="Check In" value={checkIn} onChange={setCheckIn} minDate={new Date()} />
              <TravelDateField label="Check Out" value={checkOut} onChange={setCheckOut} minDate={checkIn ?? new Date()} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Guests</label>
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GUEST_OPTIONS.map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Rooms</label>
                <Select value={rooms} onValueChange={setRooms}>
                  <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROOM_OPTIONS.map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="button"
              disabled={!isValid}
              onClick={handleSearch}
              className="h-12 w-full gap-2 rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
            >
              <Search className="size-4" />
              Search Hotels
            </Button>
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
