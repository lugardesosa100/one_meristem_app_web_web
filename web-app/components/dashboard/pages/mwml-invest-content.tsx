"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { MwmlInvestProductSheet } from "@/components/dashboard/mwml-invest-product-sheet";
import { MwmlProductInfoDialog } from "@/components/dashboard/mwml-product-info-dialog";
import { MwmlProductInvestDialog } from "@/components/dashboard/mwml-product-invest-dialog";
import { DiscountedProductsSheet } from "@/components/dashboard/discounted-products-sheet";
import { DiscountedInvestDialog } from "@/components/dashboard/discounted-invest-dialog";
import { CommercialPaperProductsSheet } from "@/components/dashboard/commercial-paper-products-sheet";
import { CommercialPaperInvestDialog } from "@/components/dashboard/commercial-paper-invest-dialog";
import { MwmlSubscribedPlanSheet } from "@/components/dashboard/mwml-subscribed-plan-sheet";
import type {
  MwmlInvestOption,
  MwmlInvestProduct,
} from "@/data/mwml-invest-options";
import type { MwmlProductInfoDetail } from "@/data/mwml-product-info";
import { useInvestmentPlans, usePlanDetails, useMyInvestments, useInvestmentDetail, PLAN_DETAILS_KEY } from "@/hooks/use-wealth";
import { wealthApi } from "@/lib/api/wealth";
import type { InvestmentPlan } from "@/lib/types/wealth";
import type { DiscountedProduct } from "@/lib/types/wealth";
import type { IssuerResponse, SeriesResponse } from "@/lib/types/wealth";
import { resolveProductType, resolvePlanProductType, getDiscountedPrefixForSlug, isCommercialPaperSlug, type InvestmentProductType } from "@/lib/enums";
import type { DiscountedPrefix } from "@/lib/api/discounted-instrument";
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

/** Map an API InvestmentPlan to the shape the info dialog expects */
function planToInfoDetail(plan: InvestmentPlan): MwmlProductInfoDetail {
  return {
    productId: plan.slug,
    title: plan.name,
    description: plan.aboutDescription ?? "",
    highlights: plan.aboutHighlights ?? [],
    videoUrl: plan.videoUrl,
  };
}

export function MWMLInvestContent({
  dependentCustomerId,
}: {
  dependentCustomerId?: string | null;
}) {
  const queryClient = useQueryClient();
  const resolvedDependentCustomerId = dependentCustomerId ?? null;
  const { data: plansResponse, isLoading, error } = useInvestmentPlans(resolvedDependentCustomerId);

  /** Transform API products → MwmlInvestOption[] for the category cards */
  const investOptions: MwmlInvestOption[] = useMemo(() => {
    if (!plansResponse?.data) return [];
    return plansResponse.data
      .filter((p) => p.isActive)
      .sort((a, b) => a.position - b.position)
      .map((product) => ({
        id: product.slug,
        title: product.name,
        description: product.description,
        sheetTitle: `Meristem ${product.name}`,
        products: product.plans
          .filter((plan) => plan.isActive)
          .sort((a, b) => a.position - b.position)
          .map((plan) => ({
            id: plan.slug,
            label: plan.name,
            uuid: plan.uuid,
          })),
      }));
  }, [plansResponse]);

  /** Build a slug → InvestmentPlan lookup from all products */
  const planBySlug = useMemo(() => {
    const map = new Map<string, InvestmentPlan>();
    if (!plansResponse?.data) return map;
    for (const product of plansResponse.data) {
      for (const plan of product.plans) {
        map.set(plan.slug, plan);
      }
    }
    return map;
  }, [plansResponse]);

  /** Build a plan-slug → parent product type lookup */
  const planProductType = useMemo(() => {
    const map = new Map<string, InvestmentProductType>();
    if (!plansResponse?.data) return map;
    for (const product of plansResponse.data) {
      const pType = resolveProductType(product.slug);
      if (pType) {
        for (const plan of product.plans) {
          map.set(plan.slug, resolvePlanProductType(plan.slug, pType));
        }
      }
    }
    return map;
  }, [plansResponse]);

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
  const [investPlan, setInvestPlan] = useState<InvestmentPlan | null>(null);
  const [investProductType, setInvestProductType] = useState<InvestmentProductType | undefined>(undefined);
  const [selectedPlanUuid, setSelectedPlanUuid] = useState<string | null>(null);
  const [subscribedSheetOpen, setSubscribedSheetOpen] = useState(false);
  const [subscribedPlacementId, setSubscribedPlacementId] = useState<string | null>(null);
  const subscribedCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Discounted instruments (MTLIP / Direct Bid) state
  const [discountedSheetOpen, setDiscountedSheetOpen] = useState(false);
  const [discountedPrefix, setDiscountedPrefix] = useState<DiscountedPrefix | null>(null);
  const [discountedSheetTitle, setDiscountedSheetTitle] = useState("");
  const [discountedInvestOpen, setDiscountedInvestOpen] = useState(false);
  const [discountedProduct, setDiscountedProduct] = useState<DiscountedProduct | null>(null);
  const [discountedInvestPrefix, setDiscountedInvestPrefix] = useState<DiscountedPrefix>("mtlip");
  const discountedCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Commercial Paper (issuer → series) state
  const [commercialPaperSheetOpen, setCommercialPaperSheetOpen] = useState(false);
  const [commercialPaperPlanUuid, setCommercialPaperPlanUuid] = useState<string | null>(null);
  const [commercialPaperSheetTitle, setCommercialPaperSheetTitle] = useState("");
  const [commercialPaperInvestOpen, setCommercialPaperInvestOpen] = useState(false);
  const [commercialPaperIssuer, setCommercialPaperIssuer] = useState<IssuerResponse | null>(null);
  const [commercialPaperSeries, setCommercialPaperSeries] = useState<SeriesResponse | null>(null);
  const commercialPaperCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch my-investments to resolve placementId for subscribed plans
  const { data: myInvestmentsResponse } = useMyInvestments(resolvedDependentCustomerId);
  const myInvestments = useMemo(() => myInvestmentsResponse?.data ?? [], [myInvestmentsResponse]);

  // Fetch detail for the selected subscribed plan
  const { data: subscribedDetailResponse, isLoading: subscribedDetailLoading } = useInvestmentDetail(
    subscribedSheetOpen ? subscribedPlacementId : null,
    resolvedDependentCustomerId,
  );

  // Fetch full plan details as soon as a product is selected
  const { data: planDetailsResponse } = usePlanDetails(selectedPlanUuid, resolvedDependentCustomerId);
  const fetchedPlan = planDetailsResponse?.data ?? null;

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
    if (!option.products.length) {
      toast.info("Product not available");
      return;
    }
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
        setSelectedPlanUuid(null);
        infoCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  const handleProductSelect = useCallback((product: MwmlInvestProduct) => {
    const plan = planBySlug.get(product.id);
    if (!plan) {
      toast.error("Product information is not available yet.");
      return;
    }

    // If the plan is unique and user is already subscribed, show portfolio sheet
    if (plan.isSubscribed && plan.isUnique) {
      if (subscribedCloseTimerRef.current) {
        clearTimeout(subscribedCloseTimerRef.current);
        subscribedCloseTimerRef.current = null;
      }
      // Find matching placementId from my-investments
      const planNameUpper = plan.name.toUpperCase();
      const match = myInvestments.find(
        (inv) =>
          (plan.coreProductId && inv.productId === plan.coreProductId) ||
          (plan.coreFundId && inv.fundId === plan.coreFundId) ||
          (inv.name?.toUpperCase().includes(planNameUpper)) ||
          (inv.productDescription?.toUpperCase().includes(planNameUpper)),
      );
      if (match) {
        setSubscribedPlacementId(match.placementId);
        setSubscribedSheetOpen(true);
      } else {
        toast.info("Investment details not found");
      }
      return;
    }

    // Discounted instruments (MTLIP / Direct Bid) → open sub-products sheet
    const discPrefix = getDiscountedPrefixForSlug(product.id);
    if (discPrefix) {
      if (discountedCloseTimerRef.current) {
        clearTimeout(discountedCloseTimerRef.current);
        discountedCloseTimerRef.current = null;
      }
      setDiscountedPrefix(discPrefix);
      setDiscountedSheetTitle(plan.name || product.label);
      setDiscountedSheetOpen(true);
      return;
    }

    // Commercial Paper → open issuer/series picker sheet
    if (isCommercialPaperSlug(product.id)) {
      if (commercialPaperCloseTimerRef.current) {
        clearTimeout(commercialPaperCloseTimerRef.current);
        commercialPaperCloseTimerRef.current = null;
      }
      setCommercialPaperPlanUuid(plan.uuid);
      setCommercialPaperSheetTitle(plan.name || product.label);
      setCommercialPaperSheetOpen(true);
      return;
    }

    const detail = planToInfoDetail(plan);

    // Explicitly prefetch plan details so it fires immediately
    queryClient.prefetchQuery({
      queryKey: [...PLAN_DETAILS_KEY, plan.uuid, resolvedDependentCustomerId],
      queryFn: () => wealthApi.getPlanDetails(plan.uuid, resolvedDependentCustomerId ? { customerId: resolvedDependentCustomerId } : undefined),
      staleTime: 2 * 60 * 1000,
    });

    if (infoCloseTimerRef.current) {
      clearTimeout(infoCloseTimerRef.current);
      infoCloseTimerRef.current = null;
    }
    setSelectedPlanUuid(plan.uuid ?? null);
    setProductDetail(detail);
    setInfoDialogOpen(true);
  }, [planBySlug, queryClient, myInvestments, resolvedDependentCustomerId]);

  const handleInvestDialogOpenChange = useCallback((open: boolean) => {
    if (investCloseTimerRef.current) {
      clearTimeout(investCloseTimerRef.current);
      investCloseTimerRef.current = null;
    }
    setInvestDialogOpen(open);
    if (!open) {
      investCloseTimerRef.current = setTimeout(() => {
        setInvestProductDetail(null);
        setInvestPlan(null);
        setInvestProductType(undefined);
        investCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  const handleStartInvestingFromInfo = useCallback(
    (detail: MwmlProductInfoDetail) => {
      setInvestPlan(fetchedPlan ?? planBySlug.get(detail.productId) ?? null);
      setInvestProductType(planProductType.get(detail.productId));
      setInvestProductDetail(detail);
      setInvestDialogOpen(true);
    },
    [planBySlug, fetchedPlan, planProductType],
  );

  const handleSubscribedSheetOpenChange = useCallback((open: boolean) => {
    if (subscribedCloseTimerRef.current) {
      clearTimeout(subscribedCloseTimerRef.current);
      subscribedCloseTimerRef.current = null;
    }
    setSubscribedSheetOpen(open);
    if (!open) {
      subscribedCloseTimerRef.current = setTimeout(() => {
        setSubscribedPlacementId(null);
        subscribedCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  // Discounted instruments handlers
  const handleDiscountedSheetOpenChange = useCallback((open: boolean) => {
    if (discountedCloseTimerRef.current) {
      clearTimeout(discountedCloseTimerRef.current);
      discountedCloseTimerRef.current = null;
    }
    setDiscountedSheetOpen(open);
    if (!open) {
      discountedCloseTimerRef.current = setTimeout(() => {
        setDiscountedPrefix(null);
        setDiscountedSheetTitle("");
        discountedCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  const handleDiscountedProductReady = useCallback(
    (product: DiscountedProduct, prefix: DiscountedPrefix) => {
      setDiscountedProduct(product);
      setDiscountedInvestPrefix(prefix);
      setDiscountedInvestOpen(true);
    },
    [],
  );

  const handleDiscountedInvestOpenChange = useCallback((open: boolean) => {
    setDiscountedInvestOpen(open);
    if (!open) {
      setTimeout(() => {
        setDiscountedProduct(null);
      }, 350);
    }
  }, []);

  // Commercial Paper handlers
  const handleCommercialPaperSheetOpenChange = useCallback((open: boolean) => {
    if (commercialPaperCloseTimerRef.current) {
      clearTimeout(commercialPaperCloseTimerRef.current);
      commercialPaperCloseTimerRef.current = null;
    }
    setCommercialPaperSheetOpen(open);
    if (!open) {
      commercialPaperCloseTimerRef.current = setTimeout(() => {
        setCommercialPaperPlanUuid(null);
        setCommercialPaperSheetTitle("");
        commercialPaperCloseTimerRef.current = null;
      }, 350);
    }
  }, []);

  const handleCommercialPaperSeriesReady = useCallback(
    (issuer: IssuerResponse, series: SeriesResponse) => {
      setCommercialPaperIssuer(issuer);
      setCommercialPaperSeries(series);
      setCommercialPaperInvestOpen(true);
    },
    [],
  );

  const handleCommercialPaperInvestOpenChange = useCallback((open: boolean) => {
    setCommercialPaperInvestOpen(open);
    if (!open) {
      setTimeout(() => {
        setCommercialPaperIssuer(null);
        setCommercialPaperSeries(null);
      }, 350);
    }
  }, []);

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
          plan={investPlan ?? undefined}
          productType={investProductType}
          dependentCustomerId={dependentCustomerId}
        />
      ) : null}

      {subscribedPlacementId ? (
        <MwmlSubscribedPlanSheet
          open={subscribedSheetOpen}
          onOpenChange={handleSubscribedSheetOpenChange}
          detail={subscribedDetailResponse?.data ?? null}
          isLoading={subscribedDetailLoading}
          customerId={dependentCustomerId}
        />
      ) : null}

      {discountedPrefix ? (
        <DiscountedProductsSheet
          open={discountedSheetOpen}
          onOpenChange={handleDiscountedSheetOpenChange}
          prefix={discountedPrefix}
          title={discountedSheetTitle}
          onProductReady={handleDiscountedProductReady}
        />
      ) : null}

      {discountedProduct ? (
        <DiscountedInvestDialog
          open={discountedInvestOpen}
          onOpenChange={handleDiscountedInvestOpenChange}
          product={discountedProduct}
          prefix={discountedInvestPrefix}
        />
      ) : null}

      {commercialPaperPlanUuid ? (
        <CommercialPaperProductsSheet
          open={commercialPaperSheetOpen}
          onOpenChange={handleCommercialPaperSheetOpenChange}
          planUuid={commercialPaperPlanUuid}
          title={commercialPaperSheetTitle}
          onSeriesReady={handleCommercialPaperSeriesReady}
        />
      ) : null}

      {commercialPaperIssuer && commercialPaperSeries ? (
        <CommercialPaperInvestDialog
          open={commercialPaperInvestOpen}
          onOpenChange={handleCommercialPaperInvestOpenChange}
          issuer={commercialPaperIssuer}
          series={commercialPaperSeries}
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
          {isLoading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <Loader2 className="size-8 animate-spin text-meristem-grey-425" />
            </div>
          ) : error ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 text-center">
              <p className="text-sm text-meristem-grey-425 dark:text-dark-200">
                Unable to load investment products.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-sm font-medium text-msbl-green-850 dark:text-msbl-green-300"
              >
                Try again
              </button>
            </div>
          ) : investOptions.length === 0 ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <p className="text-sm text-meristem-grey-425 dark:text-dark-200">
                No investment products available at the moment.
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 gap-x-4 gap-y-[28px] md:grid-cols-2">
            {investOptions.map((option, index) => (
              <InvestOptionCard
                key={option.id}
                title={option.title}
                description={option.description}
                index={index}
                onClick={() => openProductSheet(option)}
              />
            ))}
          </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
