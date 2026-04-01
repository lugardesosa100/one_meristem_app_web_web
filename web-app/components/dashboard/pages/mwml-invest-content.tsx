"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "motion/react";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { MwmlInvestProductSheet } from "@/components/dashboard/mwml-invest-product-sheet";
import { MwmlProductInfoDialog } from "@/components/dashboard/mwml-product-info-dialog";
import { MwmlProductInvestDialog } from "@/components/dashboard/mwml-product-invest-dialog";
import {
  MWML_INVEST_OPTIONS,
  type MwmlInvestOption,
  type MwmlInvestProduct,
} from "@/data/mwml-invest-options";
import {
  getMwmlProductInfo,
  type MwmlProductInfoDetail,
} from "@/data/mwml-product-info";
import { toast } from "sonner";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";
import { cn } from "@/lib/utils";

function InvestOptionCard({
  title,
  description,
  index,
  onClick,
}: {
  title: string;
  description: string;
  index: number;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      onClick={onClick}
      className={cn(
        "relative h-[102px] w-full cursor-pointer overflow-hidden rounded-[8px] border border-meristem-grey-150 bg-white p-3 px-4 text-left",
        "transition-colors hover:bg-meristem-grey-75/50 dark:border-dark-500 dark:bg-dark-700 dark:hover:bg-dark-550",
        "shadow-[0px_1px_2px_rgba(0,0,0,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msbl-green/30",
      )}
    >
      <div className="relative z-10 max-w-[calc(100%-3.25rem)] pr-1">
        <h2 className="line-clamp-1 font-sans text-base font-normal leading-tight text-meristem-grey-650 md:text-[18px] dark:text-dark-100">
          {title}
        </h2>
        <p className="mt-1 line-clamp-2 font-sans text-sm font-light leading-snug text-meristem-grey-425 md:mt-1.5 md:text-[14px] dark:text-dark-200">
          {description}
        </p>
      </div>
      <div
        className="pointer-events-none absolute bottom-0 right-0 z-0"
        aria-hidden
      >
        <img
          src="/svgs/leaf-icon.svg"
          alt=""
          className={cn(
            "h-[68px] w-[68px] object-contain object-bottom-right opacity-[0.98]",
            "translate-x-2 translate-y-2 md:translate-x-1.5 md:translate-y-1.5",
          )}
          decoding="async"
        />
      </div>
    </motion.button>
  );
}

export function MWMLInvestContent() {
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const infoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const investCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const [productSheetOpen, setProductSheetOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<MwmlInvestOption | null>(
    null,
  );
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [productDetail, setProductDetail] =
    useState<MwmlProductInfoDetail | null>(null);
  const [investDialogOpen, setInvestDialogOpen] = useState(false);
  const [investProductDetail, setInvestProductDetail] =
    useState<MwmlProductInfoDetail | null>(null);

  const handleProductSheetOpenChange = useCallback((open: boolean) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setProductSheetOpen(open);
    if (!open) {
      closeTimerRef.current = setTimeout(() => {
        setSelectedOption(null);
        closeTimerRef.current = null;
      }, 350);
    }
  }, []);

  const openProductSheet = useCallback((option: MwmlInvestOption) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setSelectedOption(option);
    setProductSheetOpen(true);
  }, []);

  const handleInfoDialogOpenChange = useCallback((open: boolean) => {
    if (infoCloseTimerRef.current) {
      clearTimeout(infoCloseTimerRef.current);
      infoCloseTimerRef.current = null;
    }
    setInfoDialogOpen(open);
    if (!open) {
      infoCloseTimerRef.current = setTimeout(() => {
        setProductDetail(null);
        infoCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  const handleProductSelect = useCallback((product: MwmlInvestProduct) => {
    const detail = getMwmlProductInfo(product.id);
    if (!detail) {
      toast.error("Product information is not available yet.");
      return;
    }
    if (infoCloseTimerRef.current) {
      clearTimeout(infoCloseTimerRef.current);
      infoCloseTimerRef.current = null;
    }
    setProductDetail(detail);
    setInfoDialogOpen(true);
  }, []);

  const handleInvestDialogOpenChange = useCallback((open: boolean) => {
    if (investCloseTimerRef.current) {
      clearTimeout(investCloseTimerRef.current);
      investCloseTimerRef.current = null;
    }
    setInvestDialogOpen(open);
    if (!open) {
      investCloseTimerRef.current = setTimeout(() => {
        setInvestProductDetail(null);
        investCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  const handleStartInvestingFromInfo = useCallback(
    (detail: MwmlProductInfoDetail) => {
      setInvestProductDetail(detail);
      setInvestDialogOpen(true);
    },
    [],
  );

  return (
    <div
      className={cn(
        "-mx-4 min-h-full bg-white px-4 pb-10 lg:-mx-8 lg:px-8 dark:bg-dark-800",
      )}
    >
      {selectedOption ? (
        <MwmlInvestProductSheet
          open={productSheetOpen}
          onOpenChange={handleProductSheetOpenChange}
          option={selectedOption}
          onProductSelect={handleProductSelect}
        />
      ) : null}

      {productDetail ? (
        <MwmlProductInfoDialog
          open={infoDialogOpen}
          onOpenChange={handleInfoDialogOpenChange}
          detail={productDetail}
          onStartInvesting={handleStartInvestingFromInfo}
        />
      ) : null}

      {investProductDetail ? (
        <MwmlProductInvestDialog
          open={investDialogOpen}
          onOpenChange={handleInvestDialogOpenChange}
          detail={investProductDetail}
        />
      ) : null}

      <motion.div
        className="w-full space-y-6 pt-2 sm:space-y-8 sm:pt-4 md:max-w-[816px]"
        initial="initial"
        animate="animate"
        variants={staggerChildren}
      >
        <motion.div variants={contentFadeIn}>
          <PageBreadcrumb homeHref="/mwml" items={[{ label: "Invest" }]} />
        </motion.div>

        <motion.div variants={contentFadeIn}>
          <div className="grid grid-cols-1 gap-x-4 gap-y-[28px] md:grid-cols-2">
            {MWML_INVEST_OPTIONS.map((option, index) => (
              <InvestOptionCard
                key={option.id}
                title={option.title}
                description={option.description}
                index={index}
                onClick={() => openProductSheet(option)}
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
