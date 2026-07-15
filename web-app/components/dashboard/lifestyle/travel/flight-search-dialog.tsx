"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ArrowUpDown, Search } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { TravelDateField } from "./travel-date-field";
import { TravelersCabinSelect } from "./travelers-cabin-select";
import { CITY_OPTIONS, type CabinClass } from "@/data/travel-mock-data";
import { useTravelStore, type TravelerCount } from "@/store/travel-store";

const TRIP_TYPES = ["Round-trip", "One-way", "Multiple Destinations"] as const;

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

interface FlightSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FlightSearchDialog({ open, onOpenChange }: FlightSearchDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const setFlightSearch = useTravelStore((s) => s.setFlightSearch);

  const [tripType, setTripType] = useState<(typeof TRIP_TYPES)[number]>("Round-trip");
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [departureDate, setDepartureDate] = useState<Date | undefined>();
  const [returnDate, setReturnDate] = useState<Date | undefined>();
  const [travelers, setTravelers] = useState<TravelerCount>({ adults: 1, children: 0, infants: 0 });
  const [cabinClass, setCabinClass] = useState<CabinClass>("Economy");

  const handleSwap = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const isValid = fromCity && toCity && departureDate && (tripType === "One-way" || returnDate);

  const handleSearch = () => {
    if (!isValid) return;
    setFlightSearch({
      tripType,
      fromCity,
      toCity,
      departureDate: departureDate ? format(departureDate, "MMM d, yyyy") : "",
      returnDate: returnDate ? format(returnDate, "MMM d, yyyy") : "",
      travelers,
      cabinClass,
    });
    onOpenChange(false);
    router.push(`${prefix}/lifestyle/travel/flights/results`);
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
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Where to next?</h2>
              <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
                Find the best flight deals across 400+ airlines worldwide.
              </p>
            </div>

            <div className="flex rounded-lg bg-meristem-grey-75 p-1 dark:bg-dark-600">
              {TRIP_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTripType(type)}
                  className={`flex-1 rounded-md py-2 text-xs font-medium transition-colors sm:text-sm ${
                    tripType === type
                      ? "bg-white text-meristem-grey-700 shadow-sm dark:bg-dark-700 dark:text-white"
                      : "text-meristem-grey-400 dark:text-dark-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="relative space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">From</label>
                <Select value={fromCity} onValueChange={setFromCity}>
                  <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                    <SelectValue placeholder="City or Airport" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITY_OPTIONS.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.city} ({option.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <button
                type="button"
                onClick={handleSwap}
                className="absolute right-4 top-[38px] z-10 flex size-8 items-center justify-center rounded-full border border-meristem-grey-150 bg-white text-msbl-green-750 dark:border-dark-500 dark:bg-dark-700 dark:text-msbl-green"
                aria-label="Swap cities"
              >
                <ArrowUpDown className="size-3.5" />
              </button>

              <div className="space-y-1.5">
                <label className="text-xs text-meristem-grey-400 dark:text-dark-200">To</label>
                <Select value={toCity} onValueChange={setToCity}>
                  <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
                    <SelectValue placeholder="City or Airport" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITY_OPTIONS.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.city} ({option.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <TravelDateField label="Departure" value={departureDate} onChange={setDepartureDate} minDate={new Date()} />
              {tripType !== "One-way" && (
                <TravelDateField
                  label="Return"
                  value={returnDate}
                  onChange={setReturnDate}
                  minDate={departureDate ?? new Date()}
                />
              )}
            </div>

            <TravelersCabinSelect
              travelers={travelers}
              onTravelersChange={setTravelers}
              cabinClass={cabinClass}
              onCabinClassChange={setCabinClass}
            />

            <Button
              type="button"
              disabled={!isValid}
              onClick={handleSearch}
              className="h-12 w-full gap-2 rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
            >
              <Search className="size-4" />
              Search Flights
            </Button>
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
