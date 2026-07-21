"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { History, PiggyBank, CirclePlus } from "lucide-react";
import { WealthPortfolioCard } from "@/components/dashboard/wealth/wealth-portfolio-card";
import { TodaysRatesSlider } from "@/components/dashboard/wealth/todays-rates-slider";
import { MyInvestments } from "@/components/dashboard/wealth/my-investments";
import { WealthActionButton } from "@/components/dashboard/wealth/wealth-action-button";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { InvestmentsSideDialog } from "@/components/dashboard/wealth/investments-side-dialog";
import { PortfolioBreakdownDialog } from "@/components/dashboard/wealth/portfolio-breakdown-dialog";
import { MwmlSubscribedPlanSheet } from "@/components/dashboard/mwml-subscribed-plan-sheet";
import { MwmlAutoInvestDialog } from "@/components/dashboard/mwml-auto-invest-dialog";
import { OnboardingBanner, useOnboardingBannerVisible } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import { useMyInvestments, useInvestmentDetail, usePortfolioPosition, useRecentPortfolioActivity, useRiskAppetite, useTodaysRates } from "@/hooks/use-wealth";
import { formatNumber } from "@/lib/utils";

type RiskLevel = "Low" | "Medium" | "High";
enum FundType {
  MoneyMarket = "Money Market Fund",
  FixedIncome = "Fixed Income Fund",
  EquityMarket = "Equity Market Fund",
  DollarMutual = "Meristem Dollar Mutual Fund",

} 

function normalizeRiskLevel(raw: string): RiskLevel {
  const lower = raw?.toLowerCase();
  if (lower === "low") return "Low";
  if (lower === "high") return "High";
  return "Medium";
}

function formatYield(value: number): string {
  const pct = value > 1 ? value : value * 100;
  return `${pct.toFixed(2)}%`;
}

export function MWMLHomeContent() {
  const router = useRouter();
  const [investmentsOpen, setInvestmentsOpen] = useState(false);
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [autoInvestOpen, setAutoInvestOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("NGN");
  const [breakdownDialogOpen, setBreakdownDialogOpen] = useState(false);
  const { data: investmentsResponse, isLoading: investmentsLoading } = useMyInvestments();
  const { data: detailResponse, isLoading: detailLoading } = useInvestmentDetail(
    detailSheetOpen ? selectedPlacementId : null,
  );
  const { data: portfolioResponse } = usePortfolioPosition();
  const { data: activityResponse } = useRecentPortfolioActivity();
  const { data: riskAppetiteResponse } = useRiskAppetite();
  const { data: todaysRatesResponse } = useTodaysRates();
  const myInvestments = investmentsResponse?.data ?? [];
  const hasRiskProfile = !!riskAppetiteResponse?.data;
  const showOnboardingBanner = useOnboardingBannerVisible();

  const portfolioData = useMemo(() => {
    const positions = portfolioResponse?.data?.positions ?? [];
    const totalValue = positions
      .filter((position) => position.currencyId === selectedCurrency)
      .reduce((sum, position) => sum + position.netWorthAmount, 0);

    return {
      balance: formatNumber(totalValue),
      profit: 0,
      profitPercentage: 0,
    };
  }, [portfolioResponse, selectedCurrency]);

  const todaysRates = useMemo(() => {
    const items = todaysRatesResponse?.data ?? [];
    return items.map((item, index) => ({
      id: String(index + 1),
      fundId: item.fundId,
      isSubscribed: item.isSubscribed,
      fundName: item.name,
      price: item.offer > 0 ? item.offer.toFixed(2) : "-",
      currency: "₦",
      tenor: "-",
      rate: formatYield(item.name === FundType.MoneyMarket ? item.effectiveYield : item.offer),
      riskLevel: normalizeRiskLevel(item.riskLevel),
    }));
  }, [todaysRatesResponse]);

  const transactionHistory = useMemo(() => {
    const items = activityResponse?.data ?? [];
    return items.map((item, index) => {
      const date = new Date(item.timestamp);
      return {
        id: String(index + 1),
        date: date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
        time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
        description: item.description,
        amount: formatNumber(Math.abs(item.amount)),
        currency: "₦",
        status: "Successful" as const,
        type: item.type?.toLowerCase() === "debit" ? ("debit" as const) : ("credit" as const),
      };
    });
  }, [activityResponse]);

  const handleInvest = () => {
    router.push("/mwml/invest");
  };

  const handleSavings = () => {
    router.push("/mwml/savings");
  };

  // Auto-invest is temporarily disabled until its backend APIs are ready.
  // const handleAutoInvest = () => {
  //   setAutoInvestOpen(true);
  // };

  const handleFundHistory = () => {
    setBreakdownDialogOpen(true);
  };

  const handleViewAllInvestments = () => {
    setInvestmentsOpen(true);
  };

  const handleInvestmentClick = (placementId: string) => {
    setSelectedPlacementId(placementId);
    setDetailSheetOpen(true);
  };

  const handleRateClick = (rate: { fundId?: string; fundName: string }) => {
    const rateName = rate.fundName.toLowerCase();
    const activeInvestment = myInvestments.find((inv) => {
      if (rate.fundId && inv.fundId && inv.fundId === rate.fundId) return true;
      const invName = (inv.productDescription ?? inv.name ?? "").toLowerCase();
      return invName.includes(rateName) || rateName.includes(invName);
    });
    if (activeInvestment) {
      handleInvestmentClick(activeInvestment.placementId);
    } else {
      router.push("/mwml/invest");
    }
  };

  return (
    <div className="space-y-6">
      {/* Banners */}
      <BannersLayout>
        {showOnboardingBanner && (
          <BannerItem>
            <OnboardingBanner />
          </BannerItem>
        )}
        {!hasRiskProfile && (
          <BannerItem>
            <InvestmentStyleBanner />
          </BannerItem>
        )}
      </BannersLayout>

      {/* Top Section: Portfolio + Today's Rates + My Investments */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left Column - Portfolio Card with Chart */}
        <div className="lg:w-[58%]">
          <WealthPortfolioCard
            portfolioBalance={portfolioData.balance}
            profit={portfolioData.profit}
            profitPercentage={portfolioData.profitPercentage}
            currency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
            onBalanceClick={() => setBreakdownDialogOpen(true)}
          />
        </div>

        {/* Right Column - Today's Rates + My Investments */}
        <div className="w-full space-y-6 lg:w-[42%]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <TodaysRatesSlider rates={todaysRates} onRateClick={handleRateClick} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <MyInvestments
              investments={myInvestments}
              isLoading={investmentsLoading}
              onViewAll={handleViewAllInvestments}
              onInvestmentClick={handleInvestmentClick}
            />
          </motion.div>
        </div>
      </div>

      {/* Action Buttons - Mobile: Invest full-width, then 2 side-by-side */}
      <motion.div
        className="space-y-3 lg:hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <WealthActionButton
          icon={<CirclePlus className="h-5 w-5" />}
          label="Invest"
          onClick={handleInvest}
          variant="primary"
          color="#15803D"
          className="w-full text-white"
        />
        <div className="grid grid-cols-2 gap-3">
          <WealthActionButton
            icon={<PiggyBank className="h-5 w-5" />}
            label="Savings"
            onClick={handleSavings}
            variant="secondary"
            color="#15803D"
            className="w-full text-white"
          />
          <WealthActionButton
            icon={<History className="h-5 w-5" />}
            label="Breakdown"
            onClick={handleFundHistory}
            variant="secondary"
            color="#15803D"
            className="w-full text-white"
          />
          {/* Auto-invest is temporarily disabled until its backend APIs are ready.
          <WealthActionButton
            icon={<RefreshCw className="h-5 w-5" />}
            label="Auto-invest"
            onClick={handleAutoInvest}
            variant="secondary"
            color="#15803D"
            className="w-full text-white"
          />
          */}
        </div>
      </motion.div>

      {/* Action Buttons - Desktop: side-by-side, full width */}
      <motion.div
        className="hidden grid-cols-3 gap-3 lg:grid"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <WealthActionButton
          icon={<CirclePlus className="h-5 w-5" />}
          label="Invest"
          onClick={handleInvest}
          variant="primary"
          color="#15803D"
          className="w-full text-white"
        />
        <WealthActionButton
          icon={<PiggyBank className="h-5 w-5" />}
          label="Savings"
          onClick={handleSavings}
          variant="secondary"
          color="#15803D"
          className="w-full text-white"
        />
        <WealthActionButton
          icon={<History className="h-5 w-5" />}
          label="Breakdown"
          onClick={handleFundHistory}
          variant="secondary"
          color="#15803D"
          className="w-full text-white"
        />
        {/* Auto-invest is temporarily disabled until its backend APIs are ready.
        <WealthActionButton
          icon={<RefreshCw className="h-5 w-5" />}
          label="Auto-invest"
          onClick={handleAutoInvest}
          variant="secondary"
          color="#15803D"
          className="w-full text-white"
        />
        */}
      </motion.div>

      {/* Transaction History - Full width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <TransactionHistory transactions={transactionHistory} />
      </motion.div>

      {/* View All Investments Side Dialog */}
      <InvestmentsSideDialog
        open={investmentsOpen}
        onOpenChange={setInvestmentsOpen}
        investments={myInvestments}
        onInvestmentClick={handleInvestmentClick}
      />

      {/* Investment Detail Sheet */}
      <MwmlSubscribedPlanSheet
        open={detailSheetOpen}
        onOpenChange={setDetailSheetOpen}
        detail={detailResponse?.data ?? null}
        isLoading={detailLoading}
      />

      {/* AutoInvest Dialog */}
      <MwmlAutoInvestDialog
        open={autoInvestOpen}
        onOpenChange={setAutoInvestOpen}
      />

      {/* Portfolio Breakdown Side Dialog */}
      <PortfolioBreakdownDialog
        open={breakdownDialogOpen}
        onOpenChange={setBreakdownDialogOpen}
      />
    </div>
  );
}

