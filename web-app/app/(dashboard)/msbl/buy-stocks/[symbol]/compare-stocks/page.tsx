import { CompareStocksContent } from "@/components/dashboard/pages/compare-stocks-content";
import {
  getStockDetails,
  stockDetailsData,
} from "@/data/stock-details-mock-data";
import { notFound } from "next/navigation";

interface CompareStocksPageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateStaticParams() {
  return Object.keys(stockDetailsData).map((symbol) => ({
    symbol,
  }));
}

export default async function CompareStocksPage({
  params,
}: CompareStocksPageProps) {
  const { symbol } = await params;
  const upperSymbol = symbol.toUpperCase();

  const stockDetails = getStockDetails(upperSymbol);

  if (!stockDetails) {
    notFound();
  }

  return <CompareStocksContent symbol={upperSymbol} />;
}
