import { StockOrdersContent } from "@/components/dashboard/pages/stock-orders-content";
import {
  getStockDetails,
  stockDetailsData,
} from "@/data/stock-details-mock-data";
import { notFound } from "next/navigation";

interface StockOrdersPageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateStaticParams() {
  return Object.keys(stockDetailsData).map((symbol) => ({
    symbol,
  }));
}

export default async function StockOrdersPage({
  params,
}: StockOrdersPageProps) {
  const { symbol } = await params;
  const upperSymbol = symbol.toUpperCase();

  const stockDetails = getStockDetails(upperSymbol);

  if (!stockDetails) {
    notFound();
  }

  return <StockOrdersContent symbol={upperSymbol} />;
}
