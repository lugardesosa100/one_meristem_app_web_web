import { LifestyleHotelDetailsContent } from "@/components/dashboard/pages/lifestyle-hotel-details-content";
import { HOTEL_OFFERS } from "@/data/travel-mock-data";

interface HotelDetailsPageProps {
  params: Promise<{ hotelId: string }>;
}

export async function generateStaticParams() {
  return HOTEL_OFFERS.map((hotel) => ({ hotelId: hotel.id }));
}

export default async function LifestyleHotelDetailsPage({ params }: HotelDetailsPageProps) {
  const { hotelId } = await params;
  return <LifestyleHotelDetailsContent hotelId={hotelId} />;
}
