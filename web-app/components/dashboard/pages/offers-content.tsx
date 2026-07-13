"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { OpportunitiesCarousel, type OpportunityCardData } from "@/components/dashboard/stock/opportunity-card";
import { PublicOfferFlow } from "@/components/dashboard/offers/public-offer-flow";
import { AddUnitsFlow } from "@/components/dashboard/offers/add-units-flow";
import { MyOfferCard } from "@/components/dashboard/offers/my-offer-card";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { myOffersData, type MyOfferRecord } from "@/data/my-offers-mock-data";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

export function OffersContent() {
  const router = useRouter();
  const [publicOfferOpen, setPublicOfferOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<MyOfferRecord | null>(null);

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
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Offers" />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <OpportunitiesCarousel items={opportunities} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h3 className="mb-4 text-lg font-normal text-meristem-grey-650 dark:text-white">My Offers</h3>
        {myOffersData.length === 0 ? (
          <p className="text-sm text-meristem-grey-400 dark:text-dark-200">You have no offers yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {myOffersData.map((offer) => (
              <MyOfferCard
                key={offer.id}
                offer={offer}
                onViewDetails={() => router.push(`/msbl/offers/${offer.id}`)}
                onAddUnits={() => setSelectedOffer(offer)}
              />
            ))}
          </div>
        )}
      </motion.div>

      <PublicOfferFlow open={publicOfferOpen} onOpenChange={setPublicOfferOpen} />
      <AddUnitsFlow offer={selectedOffer} open={!!selectedOffer} onOpenChange={(open) => !open && setSelectedOffer(null)} />
    </motion.div>
  );
}
