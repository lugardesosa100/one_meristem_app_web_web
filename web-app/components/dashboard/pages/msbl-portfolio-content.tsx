"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import {
  PortfolioBalanceCard,
  PortfolioFundAccountCard,
  PortfolioMarketUpdatesCard,
  type PortfolioMarketUpdateItem,
} from "@/components/dashboard/stock";
import { useWallet } from "@/hooks/use-wallet";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

const PORTFOLIO_TABS = ["Default portfolio", "Margin portfolio"] as const;

const marketUpdateSeed: PortfolioMarketUpdateItem[] = [
  { symbol: "ARADEL", name: "Aradel Holdings Ltd.", price: 70.23, triggerPrice: 85.15 },
  { symbol: "GTCO", name: "Guarantee Trust Bank...", logo: "/images/gtco-logo.jpg", price: 102.36, triggerPrice: 200.0 },
  { symbol: "ZENITH", name: "Zenith Bank", logo: "/images/zenith-logo.png", price: 55.0, triggerPrice: 90.0 },
  { symbol: "FCMB", name: "Fcmb Group Plc.", logo: "/images/fcmb-bank-logo.jpg", price: 25.5, triggerPrice: 35.9 },
  { symbol: "ACCESSCORP", name: "Access Bank Plc", logo: "/images/access-logo.png", price: 41.24, triggerPrice: 50.0 },
];

const marketUpdates = {
  topPicks: marketUpdateSeed,
  gainers: marketUpdateSeed.slice(0, 3),
  losers: marketUpdateSeed.slice(2),
  watchlist: marketUpdateSeed,
};

export function MSBLPortfolioContent() {
  const [portfolioTab, setPortfolioTab] = useState<string>(PORTFOLIO_TABS[0]);
  const { bankAccountDetails } = useWallet();

  return (
    <motion.div
      className="w-full max-w-[838px] space-y-4 sm:space-y-6 xl:mx-auto xl:max-w-[900px] 2xl:max-w-[1100px]"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb items={[{ label: "Portfolio" }]} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h1 className="text-xl font-medium text-meristem-grey-800 dark:text-white">Portfolio</h1>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_440px]">
        <div className="space-y-4">
          <motion.div variants={contentFadeIn}>
            <PortfolioBalanceCard
              label="Exchange"
              balance={200000983.24}
              asOfDate="8th Mar 2026"
              todayPLPercent={4.85}
              costBasis={90000000.42}
            />
          </motion.div>

          <motion.div variants={contentFadeIn}>
            <PortfolioBalanceCard
              label="NASD"
              balance={35800120.0}
              asOfDate="8th Mar 2026"
              todayPLPercent={10.25}
              costBasis={15560000.42}
            />
          </motion.div>

          <motion.div className="lg:hidden" variants={contentFadeIn}>
            <PortfolioFundAccountCard
              portfolioTabs={PORTFOLIO_TABS}
              activeTab={portfolioTab}
              onTabChange={setPortfolioTab}
              bankAccountDetails={bankAccountDetails}
            />
          </motion.div>

          <motion.div className="lg:hidden" variants={contentFadeIn}>
            <PortfolioMarketUpdatesCard
              topPicks={marketUpdates.topPicks}
              gainers={marketUpdates.gainers}
              losers={marketUpdates.losers}
              watchlist={marketUpdates.watchlist}
            />
          </motion.div>
        </div>

        <div className="hidden space-y-6 lg:block">
          <motion.div variants={contentFadeIn}>
            <PortfolioFundAccountCard
              portfolioTabs={PORTFOLIO_TABS}
              activeTab={portfolioTab}
              onTabChange={setPortfolioTab}
              bankAccountDetails={bankAccountDetails}
            />
          </motion.div>

          <motion.div variants={contentFadeIn}>
            <PortfolioMarketUpdatesCard
              topPicks={marketUpdates.topPicks}
              gainers={marketUpdates.gainers}
              losers={marketUpdates.losers}
              watchlist={marketUpdates.watchlist}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
