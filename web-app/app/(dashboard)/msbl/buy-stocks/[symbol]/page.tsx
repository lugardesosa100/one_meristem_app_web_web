import { Suspense } from "react";
import { StockDetailContent } from "@/components/dashboard/pages/stock-detail-content";
import {
  getStockDetails,
  stockDetailsData,
} from "@/data/stock-details-mock-data";
import { notFound } from "next/navigation";

interface StockDetailPageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateStaticParams() {
  return Object.keys(stockDetailsData).map((symbol) => ({
    symbol,
  }));
}

export default async function StockDetailPage({
  params,
}: StockDetailPageProps) {
  const { symbol } = await params;
  const upperSymbol = symbol.toUpperCase();

  const stockDetails = getStockDetails(upperSymbol);

  if (!stockDetails) {
  notFound();
  }

  return (
    <Suspense>
      <StockDetailContent symbol={upperSymbol} />
    </Suspense>
  );
}
