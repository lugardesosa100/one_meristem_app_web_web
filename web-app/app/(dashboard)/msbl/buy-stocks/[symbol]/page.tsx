import { StockDetailContent } from "@/components/dashboard/pages/stock-detail-content";
import { stocksData } from "@/data/stocks-mock-data";
import { notFound } from "next/navigation";

interface StockDetailPageProps {
  params: Promise<{ symbol: string }>;
}

export async function generateStaticParams() {
  return stocksData.map((stock) => ({
    symbol: stock.symbol,
  }));
}

export default async function StockDetailPage({
  params,
}: StockDetailPageProps) {
  const { symbol } = await params;
  const stock = stocksData.find((s) => s.symbol === symbol.toUpperCase());

  if (!stock) {
    notFound();
  }

  return <StockDetailContent symbol={symbol.toUpperCase()} />;
}
