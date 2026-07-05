"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { usePlanDetails } from "@/hooks/use-wealth";
import type { IssuerResponse, SeriesResponse } from "@/lib/types/wealth";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function bestDiscountRate(series?: SeriesResponse[]): number | undefined {
  if (!series?.length) return undefined;
  return series.reduce<number | undefined>((max, s) => {
    if (s.discountRate == null) return max;
    return max == null ? s.discountRate : Math.max(max, s.discountRate);
  }, undefined);
}

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

type PickerView = "issuers" | "series";

interface CommercialPaperProductsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** uuid of the commercial-paper plan, used to fetch issuers via plan details */
  planUuid: string;
  /** Title displayed at the top of the issuer list */
  title: string;
  /** Called when a series is selected under an issuer */
  onSeriesReady: (issuer: IssuerResponse, series: SeriesResponse) => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function CommercialPaperProductsSheet({
  open,
  onOpenChange,
  planUuid,
  title,
  onSeriesReady,
}: CommercialPaperProductsSheetProps) {
  const [view, setView] = useState<PickerView>("issuers");
  const [selectedIssuer, setSelectedIssuer] = useState<IssuerResponse | null>(null);

  const { data: planDetailsResponse, isLoading } = usePlanDetails(open ? planUuid : null);
  const issuers = useMemo(() => planDetailsResponse?.data?.issuers ?? [], [planDetailsResponse]);
  const selectedSeries = selectedIssuer?.series ?? [];

  const handleSelectIssuer = useCallback((issuer: IssuerResponse) => {
    setSelectedIssuer(issuer);
    setView("series");
  }, []);

  const handleSelectSeries = useCallback(
    (series: SeriesResponse) => {
      if (!selectedIssuer) return;
      onSeriesReady(selectedIssuer, series);
    },
    [selectedIssuer, onSeriesReady],
  );

  const handleOpenChange = useCallback(
    (next: boolean) => {
      onOpenChange(next);
      if (!next) {
        setTimeout(() => {
          setView("issuers");
          setSelectedIssuer(null);
        }, 350);
      }
    },
    [onOpenChange],
  );

  const handleBack = useCallback(() => {
    if (view === "series") {
      setView("issuers");
      setSelectedIssuer(null);
      return;
    }
    handleOpenChange(false);
  }, [view, handleOpenChange]);

  const headerTitle = view === "series" ? selectedIssuer?.issuer || title : title;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        showCloseButton={false}
        side="right"
        className={cn(
          "gap-0 p-0",
          "rounded-tl-[32px] border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-800",
          "h-full w-[min(100vw,484px)]! max-w-[min(100vw,484px)]! lg:w-[484px]! lg:min-w-[484px]! lg:max-w-[484px]!",
        )}
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">{headerTitle}</SheetTitle>
        <div className="flex h-full min-h-0 flex-col px-[32px] pt-[56px] pb-[40px]">
          <header className="shrink-0">
            <button
              type="button"
              onClick={handleBack}
              className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500"
              aria-label="Back"
            >
              <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>

            <h2 className="mt-[32px] font-sans text-[24px] font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {headerTitle}
            </h2>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto pt-[28px]">
            {isLoading ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-meristem-grey-425" />
              </div>
            ) : view === "issuers" ? (
              issuers.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center">
                  <p className="text-sm text-meristem-grey-425 dark:text-dark-200">
                    No issuers available at the moment.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-y-[28px] pb-4">
                  {issuers.map((issuer, index) => {
                    const rate = bestDiscountRate(issuer.series);
                    const subLabel =
                      rate != null
                        ? `${rate.toFixed(2)}% discount`
                        : `${issuer.series?.length ?? 0} series available`;

                    return (
                      <button
                        key={issuer.id ?? issuer.issuer ?? index}
                        type="button"
                        onClick={() => handleSelectIssuer(issuer)}
                        className={cn(
                          "flex h-[63px] w-full max-w-[420px] shrink-0 items-center justify-between gap-3 rounded-[8px] border border-meristem-grey-150 bg-meristem-grey-350 px-4 text-left transition-colors",
                          "hover:bg-meristem-grey-120/60 dark:border-dark-500 dark:bg-dark-550 dark:hover:bg-dark-500",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msbl-green/40",
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-1 block font-sans text-base font-normal leading-tight text-meristem-grey-650 md:text-[18px] dark:text-dark-100">
                            {issuer.issuer || "Issuer"}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block font-sans text-xs font-light text-meristem-grey-425 dark:text-dark-200">
                            {subLabel}
                          </span>
                        </span>
                        <ChevronRight className="size-5 shrink-0 text-meristem-grey-425 dark:text-dark-200" />
                      </button>
                    );
                  })}
                </div>
              )
            ) : selectedSeries.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <p className="text-sm text-meristem-grey-425 dark:text-dark-200">
                  No series available for this issuer.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-y-[28px] pb-4">
                {selectedSeries.map((series, index) => {
                  const rate =
                    series.discountRate != null ? `${series.discountRate.toFixed(2)}% discount` : null;
                  const maturity = series.maturityDate ? formatDate(series.maturityDate) : null;
                  const subLabel = [rate, maturity].filter(Boolean).join(" · ");

                  return (
                    <button
                      key={series.id ?? series.coreProductId ?? index}
                      type="button"
                      onClick={() => handleSelectSeries(series)}
                      className={cn(
                        "flex h-[63px] w-full max-w-[420px] shrink-0 items-center justify-between gap-3 rounded-[8px] border border-meristem-grey-150 bg-meristem-grey-350 px-4 text-left transition-colors",
                        "hover:bg-meristem-grey-120/60 dark:border-dark-500 dark:bg-dark-550 dark:hover:bg-dark-500",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msbl-green/40",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 block font-sans text-base font-normal leading-tight text-meristem-grey-650 md:text-[18px] dark:text-dark-100">
                          {series.seriesName || "Series"}
                        </span>
                        {subLabel && (
                          <span className="mt-0.5 line-clamp-1 block font-sans text-xs font-light text-meristem-grey-425 dark:text-dark-200">
                            {subLabel}
                          </span>
                        )}
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-meristem-grey-425 dark:text-dark-200" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
