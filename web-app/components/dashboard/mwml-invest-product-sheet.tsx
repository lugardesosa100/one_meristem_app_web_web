"use client";

import { ArrowLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import type {
  MwmlInvestOption,
  MwmlInvestProduct,
} from "@/data/mwml-invest-options";

interface MwmlInvestProductSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  option: MwmlInvestOption | null;
  onProductSelect?: (product: MwmlInvestProduct) => void;
}

export function MwmlInvestProductSheet({
  open,
  onOpenChange,
  option,
  onProductSelect,
}: MwmlInvestProductSheetProps) {
  if (!option) {
    return null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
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
        <SheetTitle className="sr-only">{option.sheetTitle}</SheetTitle>
        <div className="flex h-full min-h-0 flex-col px-[32px] pt-[56px] pb-[40px]">
          <header className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500"
              aria-label="Back"
            >
              <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>

            <div className="mt-[32px] min-w-0 md:hidden">
              <PageBreadcrumb
                homeHref="/mwml"
                className="flex-wrap"
                items={[
                  { label: "Invest", href: "/mwml/invest" },
                  { label: option.sheetTitle },
                ]}
              />
            </div>

            <h2 className="mt-[32px] hidden font-sans text-[24px] font-medium leading-none text-meristem-grey-650 md:block dark:text-dark-100">
              {option.sheetTitle}
            </h2>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto pt-[28px]">
            <div className="flex flex-col gap-y-[28px] pb-4">
              {option.products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => onProductSelect?.(product)}
                  className={cn(
                    "flex h-[63px] w-full max-w-[420px] shrink-0 items-center justify-between gap-3 rounded-[8px] border border-meristem-grey-150 bg-meristem-grey-350 px-4 text-left transition-colors",
                    "hover:bg-meristem-grey-120/60 dark:border-dark-500 dark:bg-dark-550 dark:hover:bg-dark-500",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msbl-green/40",
                  )}
                >
                  <span className="line-clamp-1 min-w-0 flex-1 font-sans text-base font-normal leading-tight text-meristem-grey-650 md:text-[18px] dark:text-dark-100">
                    {product.label}
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-meristem-grey-425 dark:text-dark-200" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
