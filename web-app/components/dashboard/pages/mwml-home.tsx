"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { History, RefreshCw, CirclePlus } from "lucide-react";
import { WealthPortfolioCard } from "@/components/dashboard/wealth/wealth-portfolio-card";
import { TodaysRatesSlider } from "@/components/dashboard/wealth/todays-rates-slider";
import { MyInvestments } from "@/components/dashboard/wealth/my-investments";
import { WealthActionButton } from "@/components/dashboard/wealth/wealth-action-button";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { InvestmentsSideDialog } from "@/components/dashboard/wealth/investments-side-dialog";
import { MwmlSubscribedPlanSheet } from "@/components/dashboard/mwml-subscribed-plan-sheet";
import { MwmlAutoInvestDialog } from "@/components/dashboard/mwml-auto-invest-dialog";
import { OnboardingBanner } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import { useMyInvestments, useInvestmentDetail, usePortfolioSummary, useRecentPortfolioActivity, useRiskAppetite } from "@/hooks/use-wealth";
import { formatNumber } from "@/lib/utils";
import type { WealthChartDataByPeriod } from "@/components/dashboard/wealth/wealth-portfolio-card";

const todaysRates = [
  {
    id: "1",
    fundName: "Equity Market Fund",
    price: "120.07",
    currency: "₦",
    tenor: "30 Days",
    rate: "15.03%",
    riskLevel: "Medium" as const,
  },
  {
    id: "2",
    fundName: "Money Market Fund",
    price: "98.50",
    currency: "₦",
    tenor: "90 Days",
    rate: "12.50%",
    riskLevel: "Low" as const,
  },
  {
    id: "3",
    fundName: "Bond Fund",
    price: "145.20",
    currency: "₦",
    tenor: "180 Days",
    rate: "14.80%",
    riskLevel: "High" as const,
  },
];

export function MWMLHomeContent() {
  const router = useRouter();
  const [investmentsOpen, setInvestmentsOpen] = useState(false);
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [autoInvestOpen, setAutoInvestOpen] = useState(false);
  const { data: investmentsResponse, isLoading: investmentsLoading } = useMyInvestments();
  const { data: detailResponse, isLoading: detailLoading } = useInvestmentDetail(
    detailSheetOpen ? selectedPlacementId : null,
  );
  const { data: portfolioResponse } = usePortfolioSummary();
  const { data: activityResponse } = useRecentPortfolioActivity();
  const { data: riskAppetiteResponse } = useRiskAppetite();
  const myInvestments = investmentsResponse?.data ?? [];
  const hasRiskProfile = !!riskAppetiteResponse?.data;

  const portfolioData = useMemo(() => {
    const summary = portfolioResponse?.data;
    const totalValue = summary?.totalValue ?? 0;
    const changeValue = summary?.changeValue ?? 0;
    const isPositive = changeValue >= 0;
    const sign = isPositive ? "+" : "-";

    return {
      balance: formatNumber(totalValue),
      profit: Math.abs(changeValue),
      profitPercentage: totalValue > 0 ? (changeValue / totalValue) * 100 : 0,
      valueChange: `${sign}₦${formatNumber(Math.abs(changeValue))} today`,
    };
  }, [portfolioResponse]);

  const chartData = useMemo<WealthChartDataByPeriod>(() => {
    const raw = portfolioResponse?.data?.chartData;
    if (!raw) return {};
    return raw as WealthChartDataByPeriod;
  }, [portfolioResponse]);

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

  const handleAutoInvest = () => {
    setAutoInvestOpen(true);
  };

  const handleFundHistory = () => {
    console.log("Fund history clicked");
  };

  const handleViewAllInvestments = () => {
    setInvestmentsOpen(true);
  };

  const handleInvestmentClick = (placementId: string) => {
    setSelectedPlacementId(placementId);
    setDetailSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Banners */}
      <BannersLayout>
        <BannerItem>
          <OnboardingBanner />
        </BannerItem>
        {!hasRiskProfile && (
          <BannerItem>
            <InvestmentStyleBanner />
          </BannerItem>
        )}
      </BannersLayout>

      {/* Top Section: Portfolio + Today's Rates + My Investments */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left Column - Portfolio Card with Chart */}
        <div className="flex-1">
          <WealthPortfolioCard
            portfolioBalance={portfolioData.balance}
            profit={portfolioData.profit}
            profitPercentage={portfolioData.profitPercentage}
            currency="NGN"
            valueChange={portfolioData.valueChange}
            chartData={chartData}
          />
        </div>

        {/* Right Column - Today's Rates + My Investments */}
        <div className="w-full space-y-6 lg:w-[340px] xl:w-[380px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <TodaysRatesSlider rates={todaysRates} />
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
            icon={<History className="h-5 w-5" />}
            label="Fund History"
            onClick={handleFundHistory}
            variant="secondary"
            color="#15803D"
            className="w-full text-white"
          />
          <WealthActionButton
            icon={<RefreshCw className="h-5 w-5" />}
            label="Auto-invest"
            onClick={handleAutoInvest}
            variant="secondary"
            color="#15803D"
            className="w-full text-white"
          />
        </div>
      </motion.div>

      {/* Action Buttons - Desktop: 3 side-by-side, full width */}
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
          icon={<RefreshCw className="h-5 w-5" />}
          label="Auto-invest"
          onClick={handleAutoInvest}
          variant="secondary"
          color="#15803D"
          className="w-full text-white"
        />
        <WealthActionButton
          icon={<History className="h-5 w-5" />}
          label="Fund History"
          onClick={handleFundHistory}
          variant="secondary"
          color="#15803D"
          className="w-full text-white"
        />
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
    </div>
  );
}

