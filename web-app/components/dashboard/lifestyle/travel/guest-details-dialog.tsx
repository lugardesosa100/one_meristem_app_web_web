"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { TravelPurchaseDialog } from "./travel-purchase-dialog";
import type { HotelOffer, RoomOption } from "@/data/travel-mock-data";
import type { TravellerDetail } from "@/store/travel-store";
import { formatNaira } from "@/components/dashboard/lifestyle/lifestyle-utils";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

const TITLE_OPTIONS = ["Mr", "Mrs", "Ms", "Dr"].map((t) => ({ id: t, name: t }));
const NATIONALITY_OPTIONS = ["Nigerian", "British", "American", "Egyptian", "Ghanaian"].map((n) => ({ id: n, name: n }));
const GENDER_OPTIONS = ["Male", "Female"].map((g) => ({ id: g, name: g }));

const EMPTY_GUEST: TravellerDetail = {
  title: "",
  firstName: "",
  lastName: "",
  middleName: "",
  dob: "",
  nationality: "",
  gender: "",
  mobile: "",
};

interface GuestDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hotel: HotelOffer;
  room: RoomOption | null;
  checkIn: string;
  checkOut: string;
  guestCount: number;
}

export function GuestDetailsDialog({
  open,
  onOpenChange,
  hotel,
  room,
  checkIn,
  checkOut,
  guestCount,
}: GuestDetailsDialogProps) {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const [guests, setGuests] = useState<TravellerDetail[]>(() =>
    Array.from({ length: guestCount }, () => ({ ...EMPTY_GUEST }))
  );
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  const nights = hotel.nights;
  const roomCharge = (room?.pricePerNight ?? hotel.pricePerNight) * nights;
  const serviceFee = roomCharge;
  const taxes = 0;
  const total = roomCharge + serviceFee + taxes;

  const updateGuest = (index: number, field: keyof TravellerDetail, value: string) => {
    setGuests((prev) => prev.map((g, i) => (i === index ? { ...g, [field]: value } : g)));
  };

  const isValid = useMemo(() => guests.every((g) => g.title && g.firstName && g.lastName && g.dob && g.nationality), [guests]);

  if (!room) return null;

  return (
    <>
      <SideDialog open={open} onOpenChange={onOpenChange}>
        <SideDialogContent>
          <SideDialogHeader showBack={false} showClose onClose={() => onOpenChange(false)}>
            <></>
          </SideDialogHeader>
          <SideDialogBody>
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Guest Details</h2>

              <div className="flex gap-3 rounded-xl border border-meristem-grey-150 p-3 dark:border-dark-500">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg">
                  <Image src="/images/ikeja-hotel.png" alt={room.name} fill className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">{room.name}</p>
                  <p className="flex items-center gap-1 text-xs text-meristem-grey-400 dark:text-dark-200">
                    {hotel.location}
                  </p>
                  <p className="mt-1 text-xs text-meristem-grey-400 dark:text-dark-200">
                    Check-in: <span className="font-medium text-meristem-grey-600 dark:text-dark-100">{checkIn} 14:00</span>
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Check-out:{" "}
                    <span className="font-medium text-meristem-grey-600 dark:text-dark-100">{checkOut} Before 12:00</span>
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Standard Room &middot; {nights * 8} nights
                  </p>
                </div>
              </div>

              {guests.map((guest, index) => (
                <div key={index} className="space-y-4 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
                  <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Guest {index + 1}</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        Title<span className="text-error">*</span>
                      </label>
                      <FormSelect
                        value={guest.title}
                        onValueChange={(v) => updateGuest(index, "title", v)}
                        options={TITLE_OPTIONS}
                        placeholder="Select Option"
                        className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        Last Name<span className="text-error">*</span>
                      </label>
                      <Input
                        value={guest.lastName}
                        onChange={(e) => updateGuest(index, "lastName", e.target.value)}
                        placeholder="Last Name"
                        className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        First Name<span className="text-error">*</span>
                      </label>
                      <Input
                        value={guest.firstName}
                        onChange={(e) => updateGuest(index, "firstName", e.target.value)}
                        placeholder="First Name"
                        className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Middle Name</label>
                      <Input
                        value={guest.middleName}
                        onChange={(e) => updateGuest(index, "middleName", e.target.value)}
                        placeholder="Middle Name"
                        className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        Date of birth<span className="text-error">*</span>
                      </label>
                      <Input
                        value={guest.dob}
                        onChange={(e) => updateGuest(index, "dob", e.target.value)}
                        placeholder="MM-DD-YYYY"
                        className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                        Nationality<span className="text-error">*</span>
                      </label>
                      <FormSelect
                        value={guest.nationality}
                        onValueChange={(v) => updateGuest(index, "nationality", v)}
                        options={NATIONALITY_OPTIONS}
                        placeholder="Select Option"
                        className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Gender</label>
                      <FormSelect
                        value={guest.gender}
                        onValueChange={(v) => updateGuest(index, "gender", v)}
                        options={GENDER_OPTIONS}
                        placeholder="Select Option"
                        className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Mobile No</label>
                      <Input
                        value={guest.mobile}
                        onChange={(e) => updateGuest(index, "mobile", e.target.value)}
                        placeholder="081234567789"
                        inputMode="numeric"
                        className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <Button
                type="button"
                disabled={!isValid}
                onClick={() => setPurchaseOpen(true)}
                className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
              >
                Continue
              </Button>
            </div>
          </SideDialogBody>
        </SideDialogContent>
      </SideDialog>

      <TravelPurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        summary={
          <div className="rounded-xl border border-meristem-grey-150 p-3 dark:border-dark-500">
            <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{room.name}</p>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{room.bedType}</p>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
              {checkIn} - {checkOut}
            </p>
          </div>
        }
        lineItems={[
          { label: "Guest", value: String(guests.length) },
          { label: `1 Room(s) x ${nights} nights`, value: formatNaira(roomCharge) },
          { label: "Service Fee", value: formatNaira(serviceFee) },
          { label: "Taxes and Fees", value: formatNaira(taxes) },
        ]}
        totalValue={formatNaira(total)}
        bookingTitle={room.name}
        bookingBadge="Standard Room"
        bookingDateLabel={`${checkIn} - ${checkOut}`}
        myTripsHref={`${prefix}/lifestyle/travel/my-trips`}
      />
    </>
  );
}
