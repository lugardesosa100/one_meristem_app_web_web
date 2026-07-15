import { notFound } from "next/navigation";
import { MyOfferDetailContent } from "@/components/dashboard/pages/my-offer-detail-content";
import { getMyOffer, myOffersData } from "@/data/my-offers-mock-data";

interface MyOfferDetailPageProps {
  params: Promise<{ offerId: string }>;
}

export async function generateStaticParams() {
  return myOffersData.map((offer) => ({ offerId: offer.id }));
}

export default async function MyOfferDetailPage({ params }: MyOfferDetailPageProps) {
  const { offerId } = await params;
  const offer = getMyOffer(offerId);

  if (!offer) {
    notFound();
  }

  return <MyOfferDetailContent offer={offer} />;
}
