import { StockFinancialsContent } from "@/components/dashboard/pages/stock-financials-content";
import {
  getStockDetails,
  stockDetailsData,
} from "@/data/stock-details-mock-data";
import { notFound } from "next/navigation";

interface DetailsOfFinancialsPageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateStaticParams() {
  return Object.keys(stockDetailsData).map((symbol) => ({
    symbol,
  }));
}

export default async function DetailsOfFinancialsPage({
  params,
}: DetailsOfFinancialsPageProps) {
  const { symbol } = await params;
  const upperSymbol = symbol.toUpperCase();

  const stockDetails = getStockDetails(upperSymbol);

  if (!stockDetails) {
    notFound();
  }

  return <StockFinancialsContent symbol={upperSymbol} />;
}
