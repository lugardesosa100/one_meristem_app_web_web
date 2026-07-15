"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { TravelBreadcrumb } from "@/components/dashboard/lifestyle/travel/travel-breadcrumb";
import { TravelPurchaseDialog } from "@/components/dashboard/lifestyle/travel/travel-purchase-dialog";
import { CITY_OPTIONS } from "@/data/travel-mock-data";
import { useTravelStore, type TravellerDetail } from "@/store/travel-store";
import { formatNaira } from "@/components/dashboard/lifestyle/lifestyle-utils";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

function cityLabel(code: string): string {
  return CITY_OPTIONS.find((c) => c.code === code)?.city ?? code;
}

const TITLE_OPTIONS = ["Mr", "Mrs", "Ms", "Dr"].map((t) => ({ id: t, name: t }));
const NATIONALITY_OPTIONS = ["Nigerian", "British", "American", "Egyptian", "Ghanaian"].map((n) => ({ id: n, name: n }));
const GENDER_OPTIONS = ["Male", "Female"].map((g) => ({ id: g, name: g }));

const EMPTY_TRAVELLER: TravellerDetail = {
  title: "",
  firstName: "",
  lastName: "",
  middleName: "",
  dob: "",
  nationality: "",
  gender: "",
  mobile: "",
};

export function LifestyleTravellerDetailsContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const flightSearch = useTravelStore((s) => s.flightSearch);
  const selectedFlight = useTravelStore((s) => s.selectedFlight);
  const setTravellersInStore = useTravelStore((s) => s.setTravellers);

  const travellerCount = Math.max(
    1,
    (flightSearch?.travelers.adults ?? 1) + (flightSearch?.travelers.children ?? 0)
  );

  const [travellers, setTravellers] = useState<TravellerDetail[]>(() =>
    Array.from({ length: travellerCount }, () => ({ ...EMPTY_TRAVELLER }))
  );
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  const fromLabel = flightSearch ? cityLabel(flightSearch.fromCity) : "Lagos";
  const toLabel = flightSearch ? cityLabel(flightSearch.toCity) : "London";
  const price = selectedFlight?.price ?? 5_906_178;
  const taxes = 1_790_250;
  const discount = 1_790_250;
  const total = price;

  const updateTraveller = (index: number, field: keyof TravellerDetail, value: string) => {
    setTravellers((prev) => prev.map((t, i) => (i === index ? { ...t, [field]: value } : t)));
  };

  const isValid = useMemo(
    () => travellers.every((t) => t.title && t.firstName && t.lastName && t.dob && t.nationality),
    [travellers]
  );

  const handleContinue = () => {
    if (!isValid) return;
    setTravellersInStore(travellers);
    setPurchaseOpen(true);
  };

  return (
    <motion.div className="mx-auto w-full max-w-5xl" initial="initial" animate="animate" variants={staggerChildren}>
      <motion.div variants={contentFadeIn}>
        <TravelBreadcrumb homeHref={prefix} trail={["Flights"]} />
      </motion.div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_360px]">
        <motion.div variants={contentFadeIn} className="space-y-6">
          <div>
            <h1 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Traveller Details</h1>
            <ol className="mt-2 list-decimal space-y-0.5 pl-4 text-xs text-meristem-grey-400 dark:text-dark-200">
              <li>Enter your name as it is mentioned on your passport.</li>
              <li>Passport should be valid for a minimum of 6 months from date of travel.</li>
            </ol>
          </div>

          {travellers.map((traveller, index) => (
            <div key={index} className="space-y-4 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                Adult {travellers.length - index}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Title<span className="text-error">*</span>
                  </label>
                  <FormSelect
                    value={traveller.title}
                    onValueChange={(v) => updateTraveller(index, "title", v)}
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
                    value={traveller.lastName}
                    onChange={(e) => updateTraveller(index, "lastName", e.target.value)}
                    placeholder="Last Name"
                    className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    First Name<span className="text-error">*</span>
                  </label>
                  <Input
                    value={traveller.firstName}
                    onChange={(e) => updateTraveller(index, "firstName", e.target.value)}
                    placeholder="First Name"
                    className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Middle Name</label>
                  <Input
                    value={traveller.middleName}
                    onChange={(e) => updateTraveller(index, "middleName", e.target.value)}
                    placeholder="Middle Name"
                    className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Date of birth<span className="text-error">*</span>
                  </label>
                  <Input
                    value={traveller.dob}
                    onChange={(e) => updateTraveller(index, "dob", e.target.value)}
                    placeholder="MM-DD-YYYY"
                    className="h-12 rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Nationality<span className="text-error">*</span>
                  </label>
                  <FormSelect
                    value={traveller.nationality}
                    onValueChange={(v) => updateTraveller(index, "nationality", v)}
                    options={NATIONALITY_OPTIONS}
                    placeholder="Select Option"
                    className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Gender</label>
                  <FormSelect
                    value={traveller.gender}
                    onValueChange={(v) => updateTraveller(index, "gender", v)}
                    options={GENDER_OPTIONS}
                    placeholder="Select Option"
                    className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Mobile No</label>
                  <Input
                    value={traveller.mobile}
                    onChange={(e) => updateTraveller(index, "mobile", e.target.value)}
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
            onClick={handleContinue}
            className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
          >
            Continue
          </Button>
        </motion.div>

        <motion.div variants={contentFadeIn} className="h-fit space-y-4 rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Trip Details</p>

          <div className="space-y-1 border-b border-meristem-grey-150 pb-3 dark:border-dark-500">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                {fromLabel} to {toLabel}
              </p>
              <span className="rounded-full border border-meristem-grey-200 px-2 py-0.5 text-[11px] font-medium text-meristem-grey-500 dark:border-dark-400 dark:text-dark-200">
                Economy
              </span>
            </div>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
              {flightSearch?.departureDate ?? "Sep 12, 2026"} &middot; British Airways
            </p>
          </div>

          {selectedFlight && (
            <div className="rounded-lg bg-[#FEF3E2] p-3 dark:bg-[#3a2c14]">
              <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{selectedFlight.layover.duration}</p>
              <p className="text-xs text-meristem-grey-500 dark:text-dark-100">{selectedFlight.layover.city}</p>
            </div>
          )}

          <div className="space-y-2 border-t border-meristem-grey-150 pt-3 dark:border-dark-500">
            <div className="flex items-center justify-between text-sm">
              <span className="text-meristem-grey-400 dark:text-dark-200">
                Flights x {travellers.length} Traveller
              </span>
              <span className="font-medium text-meristem-grey-700 dark:text-white">{formatNaira(price)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-meristem-grey-400 dark:text-dark-200">Taxes</span>
              <span className="font-medium text-meristem-grey-700 dark:text-white">{formatNaira(taxes)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-meristem-grey-400 dark:text-dark-200">Discount</span>
              <span className="font-medium text-meristem-grey-700 dark:text-white">{formatNaira(discount)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-meristem-grey-150 pt-2 dark:border-dark-500">
              <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">Total Amount</span>
              <div className="text-right">
                <p className="text-base font-semibold text-meristem-grey-700 dark:text-white">{formatNaira(total)}</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{travellers.length} person</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <TravelPurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        summary={
          <div className="space-y-3">
            <div className="rounded-xl border border-meristem-grey-150 p-3 dark:border-dark-500">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                  {fromLabel} to {toLabel}
                </p>
                <span className="rounded-full border border-meristem-grey-200 px-2 py-0.5 text-[11px] font-medium text-meristem-grey-500 dark:border-dark-400 dark:text-dark-200">
                  Economy
                </span>
              </div>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                {flightSearch?.departureDate ?? "Sep 12, 2026"} &middot; British Airways
              </p>
            </div>
            {selectedFlight && (
              <div className="rounded-lg bg-[#FEF3E2] p-3 dark:bg-[#3a2c14]">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{selectedFlight.layover.duration}</p>
                <p className="text-xs text-meristem-grey-500 dark:text-dark-100">{selectedFlight.layover.city}</p>
              </div>
            )}
            <div className="rounded-xl border border-meristem-grey-150 p-3 dark:border-dark-500">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                  {toLabel} to {fromLabel}
                </p>
                <span className="rounded-full border border-meristem-grey-200 px-2 py-0.5 text-[11px] font-medium text-meristem-grey-500 dark:border-dark-400 dark:text-dark-200">
                  Economy
                </span>
              </div>
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                {flightSearch?.returnDate ?? "Dec 12, 2026"} &middot; British Airways
              </p>
            </div>
          </div>
        }
        lineItems={[
          { label: `Flights x ${travellers.length} Traveller`, value: formatNaira(price) },
          { label: "Taxes", value: formatNaira(taxes) },
          { label: "Discount", value: formatNaira(discount) },
        ]}
        totalValue={formatNaira(total)}
        totalSubLabel={`${travellers.length} person`}
        bookingTitle={`${fromLabel} to ${toLabel}`}
        bookingBadge="Economy"
        bookingDateLabel={`${flightSearch?.departureDate ?? "Sep 12, 2026"} · British Airways`}
        myTripsHref={`${prefix}/lifestyle/travel/my-trips`}
      />
    </motion.div>
  );
}
