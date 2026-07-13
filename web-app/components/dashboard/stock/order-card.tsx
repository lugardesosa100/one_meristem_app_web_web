"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { StockOrder, StockOrderStatus } from "@/data/stock-orders-mock-data";

const statusBadgeClassName: Record<StockOrderStatus, string> = {
  executed: "bg-msbl-green-25 text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green",
  pending: "bg-warning-100 text-warning-600 dark:bg-warning-100/20 dark:text-warning-300",
  cancelled: "bg-error-100 text-error-500 dark:bg-error-100/20 dark:text-error-200",
  expired: "bg-error-100 text-error-500 dark:bg-error-100/20 dark:text-error-200",
};

const statusLabel: Record<StockOrderStatus, string> = {
  executed: "Executed",
  pending: "Pending",
  cancelled: "Cancelled",
  expired: "Expired",
};

function OrderField({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div>
      <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{label}</p>
      <p className={cn("mt-0.5 text-sm font-medium text-meristem-grey-700 dark:text-white", valueClassName)}>
        {value}
      </p>
    </div>
  );
}

interface OrderCardProps {
  order: StockOrder;
  symbol: string;
  stockName: string;
  logo: string;
}

export function OrderCard({ order, symbol, stockName, logo }: OrderCardProps) {
  return (
    <div className="rounded-lg border border-meristem-grey-150 bg-white py-1 px-1 dark:border-dark-500 dark:bg-dark-700">
      <div className="flex mb-1 items-start bg-neutral-175 p-2 border border-transparent rounded-lg px-4 justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
            <Image src={logo} alt={symbol} width={36} height={36} className="size-full object-contain" />
          </div>
          <div>
            <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">{symbol}</p>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{stockName}</p>
          </div>
        </div>
        <div className="text-right">
          <Badge className={cn("rounded-md px-2.5 py-1 text-xs font-medium", statusBadgeClassName[order.status])}>
            {statusLabel[order.status]}
          </Badge>
          <p className="mt-1 text-xs text-meristem-grey-400 dark:text-dark-200">{order.date}</p>
        </div>
      </div>

      <div className="px-4 pt-1 pb-2">
        <div className="flex items-start justify-between gap-3">
          <OrderField
            label="Action"
            value={order.action}
            valueClassName={
              order.action === "Buy"
                ? "text-msbl-green-750 dark:text-msbl-green"
                : "text-mtl-blue-500 dark:text-mtl-blue"
            }
          />
          <div className="text-right">
            <OrderField
              label="Price"
              value={`₦${order.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`}
            />
          </div>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3 border-t border-meristem-grey-150 pt-3 dark:border-dark-500">
          <OrderField label="Quantity" value={`${order.quantity.toLocaleString()} units`} />
          <div className="text-right">
            <OrderField
              label="Market status"
              value={order.marketStatus}
              valueClassName="text-[#0351D7] dark:text-mtl-blue-200"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
