"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Coins,
  FileText,
  LineChart as LineChartIcon,
  TrendingUp,
  Percent,
  Calendar,
  CalendarRange,
  Banknote,
  ShieldCheck,
  RefreshCw,
  Calculator,
  ArrowUpDown,
  ArrowDownUp,
  Layers,
  Repeat,
  PiggyBank,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MwmlProductAmountStep } from "@/components/dashboard/mwml-product-amount-step";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { useWalletStore } from "@/store";
import {
  getMwmlProductInvestDetail,
  MWML_INVEST_ACCENT,
  MWML_PERFORMANCE_PERIOD_LABELS,
  type MwmlPerformancePeriod,
  type MwmlProductInvestDetail,
} from "@/data/mwml-product-invest-detail";
import type { MwmlProductInfoDetail } from "@/data/mwml-product-info";
import type { InvestmentPlan, InvestmentPlanSettings } from "@/lib/types/wealth";
import type { InvestmentProductType } from "@/lib/enums";
import { InvestmentProductType as InvestmentProductTypeEnum } from "@/lib/enums";
import {
  MwmlInvestTransactionSheet,
  type MwmlInvestOrderDraft,
} from "@/components/dashboard/mwml-invest-transaction-sheet";

const CHART_STROKE = "#15803D";
const CHART_FILL_OPACITY = 0.18;

const PERFORMANCE_ORDER: MwmlPerformancePeriod[] = [
  "TODAY",
  "1M",
  "3M",
  "6M",
  "1Y",
];

function formatMinimumInvestment(plan: InvestmentPlan): string {
  const settings = plan.settings;
  if (!settings) return "—";

  if (settings.computeType === "bid-offer" && settings.minimumUnits != null) {
    return `${settings.minimumUnits.toLocaleString("en-US")} units`;
  }

  if (settings.minimumInvestment != null) {
    return settings.minimumInvestment.toLocaleString("en-US");
  }

  return "—";
}

function deriveInvestDetailFromPlan(plan: InvestmentPlan): MwmlProductInvestDetail {
  const settings = plan.settings;
  const fallback = getMwmlProductInvestDetail(plan.slug);

  const effectiveYield = settings?.effectiveYield != null
    ? `${settings.effectiveYield}%`
    : settings?.rateOfReturn ?? fallback.effectiveYield;

  const benchmark = settings?.returnsType ?? fallback.benchmark;

  const minimumInvestment = formatMinimumInvestment(plan);

  const navPerUnit = settings?.computeType === "bid-offer" && settings.offer != null
    ? settings.offer
    : fallback.navPerUnit;

  return {
    ...fallback,
    effectiveYield,
    benchmark,
    minimumInvestment,
    navPerUnit,
    fundSummary: plan.aboutDescription || fallback.fundSummary,
  };
}

type LucideIcon = typeof LineChartIcon;

interface SettingsRow {
  icon: LucideIcon;
  label: string;
  value: string;
}

function formatCurrency(amount: number, denomination?: string): string {
  const symbol = denomination === "USD" ? "$" : "₦";
  return `${symbol}${amount.toLocaleString("en-US")}`;
}

function buildSettingsRows(
  settings: InvestmentPlanSettings,
): SettingsRow[] {
  const rows: SettingsRow[] = [];

  // Effective Yield
  if (settings.effectiveYield != null) {
    rows.push({ icon: LineChartIcon, label: "Effective Yield", value: `${settings.effectiveYield}%` });
  } else if (settings.rateOfReturn != null) {
    rows.push({ icon: LineChartIcon, label: "Rate of Return", value: settings.rateOfReturn });
  }

  // Gross Yield
  if (settings.grossYield != null) {
    rows.push({ icon: TrendingUp, label: "Gross Yield", value: `${settings.grossYield}%` });
  }

  // Interest
  if (settings.interest != null) {
    rows.push({ icon: Percent, label: "Interest Rate", value: `${settings.interest}%` });
  }

  // Returns Type
  if (settings.returnsType != null) {
    rows.push({ icon: RefreshCw, label: "Returns Type", value: settings.returnsType });
  }

  // Risk Level
  if (settings.riskLevel != null) {
    rows.push({ icon: ShieldCheck, label: "Risk Level", value: settings.riskLevel });
  }

  // Minimum Investment
  if (settings.minimumInvestment != null) {
    rows.push({ icon: Coins, label: "Minimum Investment", value: formatCurrency(settings.minimumInvestment, settings.investmentDenomination) });
  }

  // Minimum Units (bid-offer products)
  if (settings.minimumUnits != null) {
    rows.push({ icon: Layers, label: "Minimum Units", value: `${settings.minimumUnits.toLocaleString("en-US")} units` });
  }

  // Bid / Offer prices
  if (settings.bid != null) {
    rows.push({ icon: ArrowDownUp, label: "Bid Price", value: settings.bid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 }) });
  }
  if (settings.offer != null) {
    rows.push({ icon: ArrowUpDown, label: "Offer Price", value: settings.offer.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 }) });
  }

  // Investment Denomination
  if (settings.investmentDenomination != null) {
    rows.push({ icon: Banknote, label: "Denomination", value: settings.investmentDenomination });
  }

  // Compute Type
  if (settings.computeType != null) {
    const label = settings.computeType === "bid-offer" ? "Bid-Offer" : settings.computeType.charAt(0).toUpperCase() + settings.computeType.slice(1);
    rows.push({ icon: Calculator, label: "Compute Type", value: label });
  }

  // Tenure
  if (settings.minimumTenureDays != null && settings.maximumTenureDays != null) {
    rows.push({ icon: CalendarRange, label: "Tenure", value: `${settings.minimumTenureDays} – ${settings.maximumTenureDays} days` });
  } else if (settings.minimumTenureDays != null) {
    rows.push({ icon: Calendar, label: "Minimum Tenure", value: `${settings.minimumTenureDays} days` });
  }

  // Processing Fee
  if (settings.processingFeePercentage != null) {
    rows.push({ icon: Percent, label: "Processing Fee", value: `${settings.processingFeePercentage}%` });
  }

  // Recurring
  if (settings.minimumRecurringAmount != null) {
    rows.push({ icon: Repeat, label: "Min. Recurring Amount", value: formatCurrency(settings.minimumRecurringAmount, settings.investmentDenomination) });
  }
  if (settings.minimumRecurringUnits != null) {
    rows.push({ icon: Repeat, label: "Min. Recurring Units", value: `${settings.minimumRecurringUnits.toLocaleString("en-US")} units` });
  }

  // Top-up
  if (settings.minimumTopupAmount != null) {
    rows.push({ icon: PiggyBank, label: "Min. Top-up Amount", value: formatCurrency(settings.minimumTopupAmount, settings.investmentDenomination) });
  }
  if (settings.minimumTopupUnits != null) {
    rows.push({ icon: PiggyBank, label: "Min. Top-up Units", value: `${settings.minimumTopupUnits.toLocaleString("en-US")} units` });
  }

  // Penalty
  if (settings.penaltyOnEarlyWithdrawal) {
    const pctLabel = settings.penaltyPercentage != null ? ` (${settings.penaltyPercentage}%)` : "";
    const target = settings.penaltyOnInterest ? " on interest" : "";
    rows.push({ icon: AlertTriangle, label: "Early Withdrawal Penalty", value: `Yes${target}${pctLabel}` });
  }

  return rows;
}

/** Fallback rows when no API plan is available */
function fallbackSettingsRows(invest: MwmlProductInvestDetail): SettingsRow[] {
  return [
    { icon: LineChartIcon, label: "Effective Yield", value: invest.effectiveYield },
    { icon: Building2, label: "Benchmark", value: invest.benchmark },
    { icon: Coins, label: "Minimum Investment", value: invest.minimumInvestment },
  ];
}

interface MwmlProductInvestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: MwmlProductInfoDetail;
  plan?: InvestmentPlan;
  productType?: InvestmentProductType;
  dependentCustomerId?: string | null;
}

export function MwmlProductInvestDialog({
  open,
  onOpenChange,
  detail,
  plan,
  productType,
  dependentCustomerId,
}: MwmlProductInvestDialogProps) {
  const gradId = useId().replace(/:/g, "");
  const { availableBalance } = useWalletStore();

  const invest = useMemo(
    () => plan ? deriveInvestDetailFromPlan(plan) : getMwmlProductInvestDetail(detail.productId),
    [detail.productId, plan],
  );
  const [tab, setTab] = useState("about");
  const [period, setPeriod] = useState<MwmlPerformancePeriod>("1M");
  const [summaryExpanded, setSummaryExpanded] = useState(false);

  const settingsRows = useMemo(() => {
    if (plan?.settings) {
      return buildSettingsRows(plan.settings);
    }
    return fallbackSettingsRows(invest);
  }, [plan, invest]);

  const [flowStep, setFlowStep] = useState<"overview" | "amount">("overview");
  const [amountStepKey, setAmountStepKey] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderDraft, setOrderDraft] = useState<MwmlInvestOrderDraft | null>(
    null,
  );
  const [checkoutKey, setCheckoutKey] = useState(0);

  const handleDialogOpenChange = useCallback(
    (v: boolean) => {
      if (v) {
        setTab("about");
        setPeriod("1M");
        setSummaryExpanded(false);
        setFlowStep("overview");
      } else {
        setCheckoutOpen(false);
        setOrderDraft(null);
      }
      onOpenChange(v);
    },
    [onOpenChange],
  );

  const minInvestmentAmount = useMemo(() => {
    const raw = invest.minimumInvestment.replace(/\D/g, "");
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : 10_000;
  }, [invest.minimumInvestment]);

  const fundDisplayName = useMemo(
    () => `Meristem ${detail.title}`,
    [detail.title],
  );

  const chartRows = invest.performance[period];
  const chartConfig = {
    value: {
      label: "Performance",
      color: CHART_STROKE,
    },
  };

  const pieData = invest.assetAllocation.map((a) => ({
    name: a.name,
    value: a.value,
    color: a.color,
  }));

  const handleInvest = useCallback(() => {
    setAmountStepKey((k) => k + 1);
    setFlowStep("amount");
  }, []);

  const handleAmountContinue = (
    amount: number,
    reinvestmentPercent: number,
    reinvestEnabled: boolean,
    tenorDays?: number,
  ) => {
    setOrderDraft({ amount, reinvestmentPercent, reinvestEnabled, tenorDays });
    setCheckoutKey((k) => k + 1);
    setCheckoutOpen(true);
  };

  const handleCheckoutOpenChange = useCallback((open: boolean) => {
    setCheckoutOpen(open);
    if (!open) setOrderDraft(null);
  }, []);

  const router = useRouter();

  const handleCheckoutSuccessOkay = useCallback(() => {
    setCheckoutOpen(false);
    setOrderDraft(null);
    handleDialogOpenChange(false);
    router.push("/mwml");
    router.refresh();
  }, [handleDialogOpenChange, router]);

  const handleFactSheet = () => {
    toast.info("Fund fact sheet", {
      description: "Download will be available soon.",
    });
  };

  return (
    <>
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent
        showCloseButton={flowStep === "overview"}
        closeButtonClassName={cn(
          "top-6 right-6 flex size-10 items-center justify-center rounded-full border-0 bg-meristem-grey-75 p-0 opacity-100 shadow-none hover:bg-meristem-grey-120 hover:opacity-100",
          "dark:bg-dark-600 dark:hover:bg-dark-500 [&_svg]:size-5 [&_svg]:text-meristem-grey-650 dark:[&_svg]:text-dark-100",
        )}
        className={cn(
          "flex! flex-col! gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-3xl",
          "dark:border-dark-500 dark:bg-dark-800",
          "h-fit max-h-[calc(100dvh-32px)] w-[min(558px,calc(100vw-32px))] max-w-[min(558px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(558px,calc(100vw-32px))]",
          "translate-x-[-50%] translate-y-[-50%] data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        )}
        aria-describedby={undefined}
      >
        {flowStep === "overview" ? (
          <>
            <DialogTitle className="sr-only">{detail.title} — Invest</DialogTitle>
            <div
              className={cn(
                "max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-8",
                "pt-[calc(24px+40px+24px)]",
              )}
            >
              <div className="pr-12">
                <h2
                  className={cn(
                    "font-sans text-xl font-normal text-meristem-grey-650",
                    "md:text-2xl md:leading-normal dark:text-dark-100",
                  )}
                >
                  {detail.title}
                </h2>
              </div>

              <Tabs value={tab} onValueChange={setTab} className="mt-6 w-full">
                <TabsList
                  className={cn(
                    "grid h-auto w-full grid-cols-2 gap-0 rounded-xl bg-meristem-grey-75 p-1",
                    "dark:bg-dark-550",
                  )}
                >
                  <TabsTrigger
                    value="about"
                    className={cn(
                      "rounded-lg px-4 py-2.5 font-sans text-sm font-medium text-meristem-grey-425",
                      "data-[state=active]:bg-white data-[state=active]:text-meristem-grey-650 data-[state=active]:shadow-sm",
                      "dark:text-dark-200 dark:data-[state=active]:bg-dark-700 dark:data-[state=active]:text-dark-100",
                    )}
                  >
                    About
                  </TabsTrigger>
                  <TabsTrigger
                    value="financials"
                    className={cn(
                      "rounded-lg px-4 py-2.5 font-sans text-sm font-medium text-meristem-grey-425",
                      "data-[state=active]:bg-white data-[state=active]:text-meristem-grey-650 data-[state=active]:shadow-sm",
                      "dark:text-dark-200 dark:data-[state=active]:bg-dark-700 dark:data-[state=active]:text-dark-100",
                    )}
                  >
                    Financials
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value="about"
                  className="mt-6 space-y-6 outline-none"
                >
              <p className="font-sans text-sm font-normal text-msbl-green-850 dark:text-msbl-green-300">
                {invest.trendLabel}
              </p>

              <div className="h-[200px] w-full">
                <ChartContainer
                  config={chartConfig}
                  className="h-full aspect-auto! w-full [&>div]:h-full"
                >
                  <AreaChart
                    data={chartRows}
                    margin={{ top: 8, right: 8, left: 8, bottom: 8 }}
                  >
                    <defs>
                      <linearGradient
                        id={`mwmlPerfGrad-${gradId}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={CHART_STROKE}
                          stopOpacity={CHART_FILL_OPACITY}
                        />
                        <stop
                          offset="100%"
                          stopColor={CHART_STROKE}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" hide />
                    <YAxis hide domain={["auto", "auto"]} />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => String(value)}
                        />
                      }
                    />
                    <Area
                      type="linear"
                      dataKey="value"
                      stroke={CHART_STROKE}
                      strokeWidth={2}
                      fill={`url(#mwmlPerfGrad-${gradId})`}
                      dot={{
                        r: 4,
                        fill: CHART_STROKE,
                        stroke: "#fff",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 5,
                        fill: CHART_STROKE,
                        stroke: "#fff",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ChartContainer>
              </div>

              <div
                className="grid w-full grid-cols-5 gap-1"
                role="tablist"
                aria-label="Performance range"
              >
                {PERFORMANCE_ORDER.map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="tab"
                    aria-selected={period === p}
                    onClick={() => setPeriod(p)}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-center rounded-lg px-1 py-3 font-sans text-xs font-medium transition-colors",
                      "hover:bg-meristem-grey-75/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-msbl-green-850/30",
                      "dark:hover:bg-dark-550 dark:focus-visible:ring-msbl-green-300/30",
                      period === p
                        ? "text-msbl-green-850 dark:text-msbl-green-300"
                        : "text-meristem-grey-425 hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:text-dark-100",
                    )}
                  >
                    {MWML_PERFORMANCE_PERIOD_LABELS[p]}
                  </button>
                ))}
              </div>

              <div
                className={cn(
                  "overflow-hidden rounded-2xl bg-meristem-grey-75 dark:bg-dark-550",
                )}
              >
                {settingsRows.map((row, i) => (
                  <div
                    key={row.label}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3.5",
                      i > 0 &&
                        "border-t border-meristem-grey-150 dark:border-dark-500",
                    )}
                  >
                    <row.icon
                      className="size-5 shrink-0"
                      style={{ color: MWML_INVEST_ACCENT.purple }}
                      strokeWidth={1.5}
                    />
                    <span className="min-w-0 flex-1 font-sans text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                      {row.label}
                    </span>
                    <span className="shrink-0 font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleInvest}
                className={cn(
                  "h-[52px] w-full rounded-xl font-sans text-sm font-medium text-white transition-colors",
                  "bg-dark-750 hover:bg-meristem-grey-900",
                  "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                )}
              >
                Invest
              </button>
            </TabsContent>

                <TabsContent
                  value="financials"
                  className="mt-6 space-y-6 outline-none"
                >
              <div
                className={cn(
                  "rounded-2xl bg-meristem-grey-75 p-4 dark:bg-dark-550",
                )}
              >
                <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                  Fund Summary
                </h3>
                <p
                  className={cn(
                    "mt-3 font-sans text-sm font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200",
                    !summaryExpanded && "line-clamp-4",
                  )}
                >
                  {invest.fundSummary}
                </p>
                <button
                  type="button"
                  onClick={() => setSummaryExpanded((e) => !e)}
                  className="mt-2 font-sans text-sm font-medium"
                  style={{ color: MWML_INVEST_ACCENT.purple }}
                >
                  {summaryExpanded ? "Read less" : "Read more"}
                </button>
              </div>

              <div
                className={cn(
                  "rounded-2xl bg-meristem-grey-75 p-4 dark:bg-dark-550",
                )}
              >
                <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                  Asset Allocation
                </h3>
                <div className="mx-auto mt-4 flex h-[220px] w-full max-w-[280px] items-center justify-center">
                  <ChartContainer
                    config={{}}
                    className="mx-auto aspect-square! h-full max-h-[220px] w-full max-w-[280px]"
                  >
                    <PieChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="58%"
                        outerRadius="82%"
                        paddingAngle={5}
                        cornerRadius={10}
                        stroke="none"
                        strokeWidth={0}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                </div>
                <ul className="mt-4 space-y-3">
                  {invest.assetAllocation.map((slice) => (
                    <li
                      key={slice.name}
                      className="flex items-center justify-between gap-3 font-sans text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2 font-light text-meristem-grey-650 dark:text-dark-100">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="truncate">{slice.name}</span>
                      </span>
                      <span className="shrink-0 font-medium tabular-nums text-meristem-grey-650 dark:text-dark-100">
                        {slice.value.toLocaleString("en-US", {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}
                        %
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={handleFactSheet}
                className={cn(
                  "flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 bg-transparent font-sans text-sm font-medium transition-colors",
                  "border-[#7C3CF0] text-[#7C3CF0] hover:bg-violet-50",
                  "dark:border-violet-400 dark:text-violet-300 dark:hover:bg-dark-600",
                )}
              >
                <FileText className="size-5 shrink-0" strokeWidth={1.5} />
                Fund Fact Sheet
              </button>
              <button
                type="button"
                onClick={handleInvest}
                className={cn(
                  "h-[52px] w-full rounded-xl font-sans text-sm font-medium text-white transition-colors",
                  "bg-dark-750 hover:bg-meristem-grey-900",
                  "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                )}
              >
                Invest
                </button>
                </TabsContent>
              </Tabs>
            </div>
          </>
        ) : (
          <MwmlProductAmountStep
            key={`${detail.productId}-${amountStepKey}`}
            fundTitle={detail.title}
            minimumAmount={minInvestmentAmount}
            navPerUnit={invest.navPerUnit}
            walletBalance={availableBalance}
            tenorOptions={productType === InvestmentProductTypeEnum.MUTUAL_FUND ? undefined : plan?.settings?.daysArray}
            showReinvestOptions={
              productType === InvestmentProductTypeEnum.MUTUAL_FUND ||
              productType === InvestmentProductTypeEnum.EQUITY_MARKET_FUND ||
              productType === InvestmentProductTypeEnum.FIXED_INCOME_FUND
            }
            onBack={() => setFlowStep("overview")}
            onContinue={handleAmountContinue}
          />
        )}
      </DialogContent>
    </Dialog>

    {orderDraft ? (
      <MwmlInvestTransactionSheet
        key={checkoutKey}
        open={checkoutOpen}
        onOpenChange={handleCheckoutOpenChange}
        order={orderDraft}
        productTitle={detail.title}
        fundDisplayName={fundDisplayName}
        navPerUnit={invest.navPerUnit}
        coreFundId={plan?.coreFundId ?? ""}
        coreProductId={plan?.coreProductId ?? ""}
        productType={productType}
        customerIdOverride={dependentCustomerId}
        onSuccessOkay={handleCheckoutSuccessOkay}
      />
    ) : null}
    </>
  );
}
