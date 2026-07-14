"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ChevronDown, PlaneTakeoff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import type { FlightOffer, FlightLeg } from "@/data/travel-mock-data";
import { useTravelStore } from "@/store/travel-store";
import { cn } from "@/lib/utils";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

function LegSection({ leg }: { leg: FlightLeg }) {
  return (
    <div className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{leg.from.time}</p>
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{leg.from.code}</p>
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{leg.from.airport}</p>
        </div>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{leg.from.date}</p>
      </div>
      <div className="my-3 flex items-center gap-3 rounded-lg bg-meristem-grey-75 p-3 dark:bg-dark-600">
        <PlaneTakeoff className="size-4 shrink-0 text-msbl-green-750 dark:text-msbl-green" />
        <div>
          <p className="text-xs font-medium text-meristem-grey-700 dark:text-white">{leg.airline}</p>
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
            {leg.aircraft} &middot; {leg.duration}
          </p>
        </div>
      </div>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{leg.to.time}</p>
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{leg.to.code}</p>
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{leg.to.airport}</p>
        </div>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{leg.to.date}</p>
      </div>
    </div>
  );
}

function BaggageAllowance() {
  return (
    <div className="rounded-xl border border-meristem-grey-150 dark:border-dark-500">
      <p className="border-b border-meristem-grey-150 px-4 py-3 text-sm font-medium text-meristem-grey-700 dark:border-dark-500 dark:text-white">
        Baggage allowance
      </p>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm text-meristem-grey-400 dark:text-dark-200">Cabin</span>
        <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">1 x 7kg</span>
      </div>
      <div className="flex items-center justify-between border-t border-meristem-grey-150 px-4 py-3 dark:border-dark-500">
        <span className="text-sm text-meristem-grey-400 dark:text-dark-200">Check in</span>
        <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">1 x 7kg</span>
      </div>
    </div>
  );
}

interface TripAccordionProps {
  label: string;
  route: string;
  cabinClass: string;
  leg: FlightLeg;
  layover?: { duration: string; city: string; airport: string };
  defaultOpen?: boolean;
}

function TripAccordion({ label, route, cabinClass, leg, layover, defaultOpen = false }: TripAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-meristem-grey-150 dark:border-dark-500">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{label}</span>
        <ChevronDown className={cn("size-4 text-meristem-grey-400 transition-transform dark:text-dark-200", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-meristem-grey-150 p-4 dark:border-dark-500">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{route}</span>
            <span className="rounded-full border border-meristem-grey-200 px-2.5 py-0.5 text-xs font-medium text-meristem-grey-600 dark:border-dark-400 dark:text-dark-100">
              {cabinClass}
            </span>
          </div>
          <LegSection leg={leg} />
          {layover && (
            <div className="rounded-lg bg-[#FEF3E2] p-3 dark:bg-[#3a2c14]">
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{layover.duration}</p>
              <p className="text-sm text-meristem-grey-600 dark:text-dark-100">{layover.city}</p>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{layover.airport}</p>
            </div>
          )}
          <BaggageAllowance />
        </div>
      )}
    </div>
  );
}

interface FlightDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  flight: FlightOffer | null;
  fromLabel: string;
  toLabel: string;
}

export function FlightDetailsDialog({ open, onOpenChange, flight, fromLabel, toLabel }: FlightDetailsDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const setSelectedFlight = useTravelStore((s) => s.setSelectedFlight);

  if (!flight) return null;

  const handleContinue = () => {
    setSelectedFlight(flight);
    onOpenChange(false);
    router.push(`${prefix}/lifestyle/travel/flights/traveller-details`);
  };

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent>
        <SideDialogHeader showBack={false} showClose onClose={() => onOpenChange(false)}>
          <></>
        </SideDialogHeader>
        <SideDialogBody>
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Flight Details</h2>
              <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
                {fromLabel} to {toLabel} &middot; 1 passenger
              </p>
            </div>

            <TripAccordion
              label="Outbound trip"
              route={`${fromLabel} → ${toLabel}`}
              cabinClass={flight.cabinClass}
              leg={flight.outbound}
            />
            <TripAccordion
              label="Return trip"
              route={`${toLabel} → ${fromLabel}`}
              cabinClass={flight.cabinClass}
              leg={flight.inbound}
              layover={flight.layover}
              defaultOpen
            />

            <Button
              type="button"
              onClick={handleContinue}
              className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
            >
              Continue
            </Button>
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
