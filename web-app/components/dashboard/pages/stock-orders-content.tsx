"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { TabRow } from "@/components/dashboard/stock/tab-row";
import { OrderCard } from "@/components/dashboard/stock/order-card";
import { stocksData } from "@/data/stocks-mock-data";
import { getStockDetails } from "@/data/stock-details-mock-data";
import { generateStockOrders } from "@/data/stock-orders-mock-data";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const ORDER_TABS = [
  { id: "all", label: "All" },
  { id: "executed", label: "Executed" },
  { id: "pending", label: "Pending" },
  { id: "cancelled", label: "Cancelled" },
] as const;
type OrderTab = (typeof ORDER_TABS)[number]["id"];

interface StockOrdersContentProps {
  symbol: string;
}

export function StockOrdersContent({ symbol }: StockOrdersContentProps) {
  const [activeTab, setActiveTab] = useState<OrderTab>("all");

  const stock = useMemo(() => stocksData.find((s) => s.symbol === symbol), [symbol]);
  const stockDetails = useMemo(() => getStockDetails(symbol), [symbol]);

  const displayPrice = stock?.price ?? stockDetails?.stats.closingPrice ?? 0;
  const displayFullName = stock?.fullName ?? stockDetails?.about.split(".")[0] ?? symbol;
  const displayLogo = stock?.logo ?? "/images/default-avatar.png";

  const orders = useMemo(() => generateStockOrders(symbol, displayPrice), [symbol, displayPrice]);

  const filteredOrders = useMemo(() => {
    if (activeTab === "all") return orders;
    if (activeTab === "cancelled") {
      return orders.filter((order) => order.status === "cancelled" || order.status === "expired");
    }
    return orders.filter((order) => order.status === activeTab);
  }, [orders, activeTab]);

  if (!stockDetails) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-meristem-grey-400 dark:text-dark-200">Stock not found</p>
      </div>
    );
  }

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb
          items={[
            { label: "Stocks List", href: "/msbl/buy-stocks" },
            { label: symbol, href: `/msbl/buy-stocks/${symbol}` },
          ]}
        />
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
          <Image src={displayLogo} alt={symbol} width={36} height={36} className="size-full object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-meristem-grey-700 dark:text-white">Orders</h1>
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
            {symbol} · {displayFullName}
          </p>
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <TabRow tabs={ORDER_TABS} active={activeTab} onChange={setActiveTab} stretch />
      </motion.div>

      {filteredOrders.length === 0 ? (
        <motion.div variants={contentFadeIn} className="py-12 text-center">
          <p className="text-sm text-meristem-grey-400 dark:text-dark-200">No orders in this category.</p>
        </motion.div>
      ) : (
        <motion.div variants={contentFadeIn} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} symbol={symbol} stockName={displayFullName} logo={displayLogo} />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
