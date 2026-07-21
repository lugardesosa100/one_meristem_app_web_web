"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { LineChart, List, FileText, Megaphone } from "lucide-react";
import { OnboardingBanner, useOnboardingBannerVisible } from "@/components/dashboard/onboarding-banner";
import { InvestmentStyleBanner } from "@/components/dashboard/investment-style-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";
import { FormTabs } from "@/components/ui/form-tabs";
import { PublicOfferFlow } from "@/components/dashboard/offers/public-offer-flow";
import { AddUnitsFlow } from "@/components/dashboard/offers/add-units-flow";
import { MyOfferCard } from "@/components/dashboard/offers/my-offer-card";
import { myOffersData, type MyOfferRecord } from "@/data/my-offers-mock-data";
import {
  StocksPortfolioCard,
  HoldingsSection,
  MarketUpdatesCard,
  FundWalletSummaryCard,
  OpportunitiesCarousel,
  MsblActionButton,
  NewTradeSheet,
  type HoldingItem,
  type MarketUpdateItem,
  type OpportunityCardData,
} from "@/components/dashboard/stock";
import { useWallet } from "@/hooks/use-wallet";
import { useRiskAppetite } from "@/hooks/use-wealth";

const holdings: HoldingItem[] = [
  {
    symbol: "FCMB",
    name: "FCMB Group Plc",
    logo: "/images/fcmb-bank-logo.jpg",
    units: 9376,
    currentValue: 19520983.0,
    gainAmount: 23084.23,
    gainPercent: 2.09,
    portfolioWeight: 43.8,
  },
  {
    symbol: "GTB",
    name: "Guaranty Trust Holding",
    logo: "/images/gtco-logo.jpg",
    units: 9376,
    currentValue: 8023084.23,
    gainAmount: 23084.23,
    gainPercent: 24.09,
    portfolioWeight: 43.8,
  },
];

const marketUpdateSeed: Omit<MarketUpdateItem, "action">[] = [
  { symbol: "FCMB", name: "FCMB Group Plc", logo: "/images/fcmb-bank-logo.jpg", price: 102.36, targetPrice: 200.12 },
  { symbol: "ACCESSCORP", name: "Access Holdings", logo: "/images/access-logo.png", price: 70.23, targetPrice: 850.05 },
  { symbol: "ZENITH", name: "Zenith Bank Plc", logo: "/images/zenith-logo.png", price: 42.36, targetPrice: 50.45 },
  { symbol: "ARADEL", name: "Aradel Holdings", price: 136.1, targetPrice: 300.1 },
  { symbol: "GTCO", name: "Guaranty Trust Holding", logo: "/images/gtco-logo.jpg", price: 12.36, targetPrice: 40.0 },
];

const marketUpdates = {
  topPicks: marketUpdateSeed.map((item) => ({ ...item, action: "Buy" as const })),
  gainers: marketUpdateSeed.slice(0, 3).map((item) => ({ ...item, action: "Buy" as const })),
  losers: marketUpdateSeed.slice(2).map((item) => ({ ...item, action: "Sell" as const })),
  watchlist: marketUpdateSeed.slice(1, 4).map((item) => ({ ...item, action: "Buy" as const })),
};

const PORTFOLIO_TABS = ["Default portfolio", "Margin portfolio"] as const;

export function MSBLHomeContent() {
  const router = useRouter();
  const [portfolioTab, setPortfolioTab] = useState<string>(PORTFOLIO_TABS[0]);
  const [newTradeOpen, setNewTradeOpen] = useState(false);
  const [publicOfferOpen, setPublicOfferOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<MyOfferRecord | null>(null);

  const { availableBalance, bankAccountDetails } = useWallet();
  const { data: riskAppetiteResponse } = useRiskAppetite();
  const hasRiskProfile = !!riskAppetiteResponse?.data;
  const showOnboardingBanner = useOnboardingBannerVisible();

  const opportunities: OpportunityCardData[] = useMemo(
    () => [
      {
        id: "public-offer",
        title: "Meristem Public Offer",
        description: "Own a stake in a financial company with strong growth potential. ₦10.50 per share · Closes 24 May 2026.",
        ctaLabel: "Apply now",
        backgroundClassName: "bg-gradient-to-br from-msbl-green-750 to-msbl-green-850",
        onCtaClick: () => setPublicOfferOpen(true),
      },
      {
        id: "curated-opportunities",
        title: "Discover carefully selected investment opportunities",
        description: "Curated investment ideas.",
        ctaLabel: "Explore",
        backgroundClassName: "bg-gradient-to-br from-mtl-blue-500 to-mtl-blue-700",
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-xs"
      >
        <FormTabs tabs={[...PORTFOLIO_TABS]} activeTab={portfolioTab} onTabChange={setPortfolioTab} />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_440px]">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <StocksPortfolioCard
              balance={availableBalance || 200000983.24}
              asOfDate="8th Mar 2026"
              todayPLPercent={4.85}
              costBasis={90000000.42}
              detailsHref="/msbl/buy-stocks"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="grid grid-cols-4 overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-500"
          >
            <MsblActionButton
              icon={<LineChart className="h-5 w-5" />}
              label="New Trade"
              onClick={() => setNewTradeOpen(true)}
              showDivider
            />
            <MsblActionButton
              icon={<List className="h-5 w-5" />}
              label="Stocks List"
              onClick={() => router.push("/msbl/buy-stocks")}
              showDivider
            />
            <MsblActionButton
              icon={<FileText className="h-5 w-5" />}
              label="Orders"
              onClick={() => router.push("/msbl/orders")}
              showDivider
            />
            <MsblActionButton
              icon={<Megaphone className="h-5 w-5" />}
              label="Offers"
              onClick={() => router.push("/msbl/offers")}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <HoldingsSection items={holdings} onViewAll={() => router.push("/msbl/buy-stocks")} />
          </motion.div>

          {myOffersData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-normal text-meristem-grey-650 dark:text-white">My Offers</h3>
                <button
                  type="button"
                  onClick={() => router.push("/msbl/offers")}
                  className="text-sm font-medium text-meristem-grey-650 underline dark:text-msbl-green"
                >
                  View All
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {myOffersData.map((offer) => (
                  <MyOfferCard
                    key={offer.id}
                    offer={offer}
                    onViewDetails={() => router.push(`/msbl/offers/${offer.id}`)}
                    onAddUnits={() => setSelectedOffer(offer)}
                  />
                ))}
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-normal text-meristem-grey-650 dark:text-white">Opportunities</h3>
            </div>
            <OpportunitiesCarousel items={opportunities} />
          </motion.div>

          <motion.div
            className="lg:hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <FundWalletSummaryCard bankAccountDetails={bankAccountDetails} />
          </motion.div>

          <motion.div
            className="lg:hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
          >
            <MarketUpdatesCard
              topPicks={marketUpdates.topPicks}
              gainers={marketUpdates.gainers}
              losers={marketUpdates.losers}
              watchlist={marketUpdates.watchlist}
              onViewAll={() => router.push("/msbl/buy-stocks")}
            />
          </motion.div>
        </div>

        <div className="hidden space-y-6 lg:block">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <FundWalletSummaryCard bankAccountDetails={bankAccountDetails} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <MarketUpdatesCard
              topPicks={marketUpdates.topPicks}
              gainers={marketUpdates.gainers}
              losers={marketUpdates.losers}
              watchlist={marketUpdates.watchlist}
              onViewAll={() => router.push("/msbl/buy-stocks")}
            />
          </motion.div>
        </div>
      </div>

      <NewTradeSheet open={newTradeOpen} onOpenChange={setNewTradeOpen} />
      <PublicOfferFlow open={publicOfferOpen} onOpenChange={setPublicOfferOpen} />
      <AddUnitsFlow offer={selectedOffer} open={!!selectedOffer} onOpenChange={(open) => !open && setSelectedOffer(null)} />
    </div>
  );
}
