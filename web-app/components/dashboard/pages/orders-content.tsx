"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { TabRow } from "@/components/dashboard/stock/tab-row";
import { OrderCard } from "@/components/dashboard/stock/order-card";
import { generateAllOrders } from "@/data/stock-orders-mock-data";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const ORDER_TABS = [
  { id: "all", label: "All" },
  { id: "executed", label: "Executed" },
  { id: "pending", label: "Pending" },
  { id: "cancelled", label: "Cancelled" },
] as const;
type OrderTab = (typeof ORDER_TABS)[number]["id"];

export function OrdersContent() {
  const [activeTab, setActiveTab] = useState<OrderTab>("all");

  const orders = useMemo(() => generateAllOrders(), []);

  const filteredOrders = useMemo(() => {
    if (activeTab === "all") return orders;
    if (activeTab === "cancelled") {
      return orders.filter((order) => order.status === "cancelled" || order.status === "expired");
    }
    return orders.filter((order) => order.status === activeTab);
  }, [orders, activeTab]);

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb items={[{ label: "Orders" }]} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h1 className="text-lg font-semibold text-meristem-grey-700 dark:text-white">Orders</h1>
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
            <OrderCard
              key={order.id}
              order={order}
              symbol={order.symbol}
              stockName={order.stockName}
              logo={order.logo}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
