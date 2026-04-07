"use client";

import { useState } from "react";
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
import { useMyInvestments, useInvestmentDetail } from "@/hooks/use-wealth";
import type { WealthChartDataByPeriod } from "@/components/dashboard/wealth/wealth-portfolio-card";

const portfolioData = {
  balance: "200,000,983.24",
  profit: 4293.3,
  profitPercentage: 4.82,
  valueChange: "+₦4,293.30 today",
};

const chartData: WealthChartDataByPeriod = {
  "7D": [
    { date: "Apr 14", value: 5200 },
    { date: "Apr 15", value: 5800 },
    { date: "Apr 16", value: 7200 },
    { date: "Apr 17", value: 5500 },
    { date: "Apr 18", value: 4800 },
    { date: "Apr 19", value: 5600 },
    { date: "Apr 20", value: 3200 },
  ],
  "1M": [
    { date: "Week 1", value: 4200 },
    { date: "Week 2", value: 6100 },
    { date: "Week 3", value: 5300 },
    { date: "Week 4", value: 7800 },
  ],
  "3M": [
    { date: "Jan", value: 3800 },
    { date: "Feb", value: 5200 },
    { date: "Mar", value: 6800 },
  ],
  "6M": [
    { date: "Nov", value: 2100 },
    { date: "Dec", value: 3500 },
    { date: "Jan", value: 4200 },
    { date: "Feb", value: 5200 },
    { date: "Mar", value: 6100 },
    { date: "Apr", value: 5500 },
  ],
  "1Y": [
    { date: "May '24", value: 1800 },
    { date: "Jul '24", value: 3200 },
    { date: "Sep '24", value: 2500 },
    { date: "Nov '24", value: 4100 },
    { date: "Jan '25", value: 5800 },
    { date: "Mar '25", value: 5500 },
  ],
  All: [
    { date: "2021", value: 800 },
    { date: "2022", value: 2500 },
    { date: "2023", value: 3800 },
    { date: "2024", value: 4200 },
    { date: "2025", value: 5500 },
  ],
};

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

const transactionHistory = [
  {
    id: "1",
    date: "August 26, 2025",
    time: "3:24 AM",
    description: "Q3, 2025 Dividend Reinvestment",
    amount: "2,000.90",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "2",
    date: "July 10, 2025",
    time: "3:24 AM",
    description: "Sold 8,020 units @ 1.44",
    amount: "15,900.45",
    currency: "₦",
    status: "Successful" as const,
    type: "debit" as const,
  },
  {
    id: "3",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful" as const,
    type: "credit" as const,
  },
  {
    id: "4",
    date: "June 30, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "5",
    date: "June 12, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Pending" as const,
    type: "credit" as const,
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
  const myInvestments = investmentsResponse?.data ?? [];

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

