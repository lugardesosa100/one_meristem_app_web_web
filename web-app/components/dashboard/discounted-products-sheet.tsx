"use client";

import { useCallback, useMemo } from "react";
import { ArrowLeft, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useDiscountedProducts } from "@/hooks/use-wealth";
import type { DiscountedPrefix } from "@/lib/api/discounted-instrument";
import type { DiscountedProduct } from "@/lib/types/wealth";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface DiscountedProductsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which API prefix to use: "mtlip" or "direct-bid" */
  prefix: DiscountedPrefix;
  /** Title displayed at the top of the sheet */
  title: string;
  /** Called when a sub-product is selected */
  onProductReady: (
    product: DiscountedProduct,
    prefix: DiscountedPrefix,
  ) => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function DiscountedProductsSheet({
  open,
  onOpenChange,
  prefix,
  title,
  onProductReady,
}: DiscountedProductsSheetProps) {
  const { data: productsResponse, isLoading: productsLoading } =
    useDiscountedProducts(open ? prefix : null);

  const products = useMemo(
    () => productsResponse?.data ?? [],
    [productsResponse],
  );

  // Deduplicate products by instrumentId — API may return duplicates at different rate tiers
  const uniqueProducts = useMemo(() => {
    const seen = new Set<string>();
    return products.filter((p) => {
      if (seen.has(p.instrumentId)) return false;
      seen.add(p.instrumentId);
      return true;
    });
  }, [products]);

  const sheetTitle = useMemo(() => {
    if (uniqueProducts.length > 0) {
      return uniqueProducts[0].productDescription || title;
    }
    return title;
  }, [uniqueProducts, title]);

  const handleSelectProduct = useCallback(
    (product: DiscountedProduct) => {
      onProductReady(product, prefix);
    },
    [onProductReady, prefix],
  );

  const handleOpenChange = useCallback(
    (next: boolean) => {
      onOpenChange(next);
    },
    [onOpenChange],
  );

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
        <SheetTitle className="sr-only">{sheetTitle}</SheetTitle>
        <div className="flex h-full min-h-0 flex-col px-[32px] pt-[56px] pb-[40px]">
          <header className="shrink-0">
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500"
              aria-label="Back"
            >
              <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>

            <h2 className="mt-[32px] font-sans text-[24px] font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {sheetTitle}
            </h2>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto pt-[28px]">
            {productsLoading ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-meristem-grey-425" />
              </div>
            ) : uniqueProducts.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <p className="text-sm text-meristem-grey-425 dark:text-dark-200">
                  No products available at the moment.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-y-[28px] pb-4">
                {uniqueProducts.map((product) => {
                  return (
                    <button
                      key={product.instrumentId}
                      type="button"
                      onClick={() => handleSelectProduct(product)}
                      className={cn(
                        "flex h-[63px] w-full max-w-[420px] shrink-0 items-center justify-between gap-3 rounded-[8px] border border-meristem-grey-150 bg-meristem-grey-350 px-4 text-left transition-colors",
                        "hover:bg-meristem-grey-120/60 dark:border-dark-500 dark:bg-dark-550 dark:hover:bg-dark-500",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msbl-green/40",
                        "disabled:opacity-60",
                      )}
                    >
                      <span className="line-clamp-1 min-w-0 flex-1 font-sans text-base font-normal leading-tight text-meristem-grey-650 md:text-[18px] dark:text-dark-100">
                        {product.instrumentDescription}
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
