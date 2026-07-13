"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { cn, formatNumber } from "@/lib/utils";

export interface OrderSummary {
  symbol: string;
  stockName: string;
  logo?: string;
  quantity: number;
  orderType: "Buy" | "Sell";
  priceType: "Market Order" | "Limit Order";
  portfolio: string;
  orderDuration: string;
  transactionCharges: number;
  estimatedAmount: number;
}

const orderTypeBadgeClassName: Record<OrderSummary["orderType"], string> = {
  Buy: "bg-msbl-green-25 text-msbl-green-75 dark:bg-msbl-green/10 dark:text-msbl-green",
  Sell: "bg-mtl-blue-100 text-mtl-blue-500 dark:bg-mtl-blue/10 dark:text-mtl-blue",
};

function StockHeader({ symbol, stockName, logo }: Pick<OrderSummary, "symbol" | "stockName" | "logo">) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
        {logo ? (
          <Image src={logo} alt={symbol} width={56} height={56} className="size-full object-contain" />
        ) : (
          <span className="text-sm font-bold text-meristem-grey-600 dark:text-meristem-grey-300">
            {symbol.slice(0, 2)}
          </span>
        )}
      </div>
      <p className="mt-3 text-base font-semibold text-meristem-grey-700 dark:text-white">{symbol}</p>
      <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">{stockName}</p>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-t border-meristem-grey-150 py-3 first:border-t-0 dark:border-dark-500">
      <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{label}</span>
      <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</span>
    </div>
  );
}

interface OrderPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: OrderSummary | null;
  onConfirm: () => void;
}

export function OrderPreviewDialog({ open, onOpenChange, order, onConfirm }: OrderPreviewDialogProps) {
  if (!order) return null;

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[460px]">
        <SideDialogHeader showBack={false} showClose onClose={() => onOpenChange(false)}>
          <SideDialogTitle className="text-center text-xl font-medium text-meristem-grey-700 dark:text-white">
            Preview your order
          </SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody>
          <StockHeader symbol={order.symbol} stockName={order.stockName} logo={order.logo} />

          <div className="mt-5 border rounded-xl p-1">
            <div className="flex items-center justify-between rounded-xl bg-[#00000008] px-4 py-3 dark:bg-dark-600">
              <div>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Stock quantity</p>
                <p className="mt-0.5 text-base font-medium text-meristem-grey-700 dark:text-white">
                  {order.quantity.toLocaleString()} shares
                </p>
              </div>
              <Badge className={cn("rounded-md px-2.5 py-1 text-xs font-medium", orderTypeBadgeClassName[order.orderType])}>
                {order.orderType}
              </Badge>
            </div>

            <div className="px-4">
              <DetailRow label="Order Type" value={order.priceType} />
              <DetailRow label="Portfolio" value={order.portfolio} />
              <DetailRow label="Order Duration" value={order.orderDuration} />
              <DetailRow label="Transaction charges" value={`₦${formatNumber(order.transactionCharges)}`} />
              <DetailRow label="Estimated amount" value={`₦${formatNumber(order.estimatedAmount)}`} />
            </div>
          </div>
        </SideDialogBody>

        <SideDialogFooter>
          <Button
            onClick={onConfirm}
            className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90"
          >
            Confirm Order
          </Button>
        </SideDialogFooter>
      </SideDialogContent>
    </SideDialog>
  );
}

export interface PlacedOrder extends OrderSummary {
  marketPrice: number;
  orderReference: string;
  placedAt: Date;
}

const orderPlacedBadgeSrc: Record<OrderSummary["orderType"], string> = {
  Buy: "/svgs/star-green.svg",
  Sell: "/svgs/star-blue.svg",
};

const orderPlacedGlowClassName: Record<OrderSummary["orderType"], string> = {
  Buy: "shadow-[0_0_60px_20px_rgba(22,163,74,0.15)]",
  Sell: "shadow-[0_0_60px_20px_rgba(60,109,154,0.15)]",
};

interface OrderPlacedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: PlacedOrder | null;
  onDone: () => void;
}

export function OrderPlacedDialog({ open, onOpenChange, order, onDone }: OrderPlacedDialogProps) {
  const router = useRouter();

  if (!order) return null;

  const handleViewOpenOrders = () => {
    onOpenChange(false);
    router.push(`/msbl/buy-stocks/${order.symbol}/orders`);
  };

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[460px]">
        <SideDialogHeader showBack={false} showClose={false} className="text-center">
          <div
            className={cn(
              "relative mx-auto flex size-[70px] items-center justify-center rounded-full",
              orderPlacedGlowClassName[order.orderType]
            )}
          >
            <Image
              src={orderPlacedBadgeSrc[order.orderType]}
              alt=""
              width={70}
              height={69}
              className="absolute inset-0 size-full"
            />
            <CheckCircle2 className="relative size-8 text-white" strokeWidth={2.5} />
          </div>
          <SideDialogTitle className="mt-4 text-center text-xl font-semibold text-meristem-grey-700 dark:text-white">
            {order.orderType} order placed
          </SideDialogTitle>
          <p className="mt-1 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
            Your order has been placed
          </p>
        </SideDialogHeader>

        <SideDialogBody>

          <div className="mt-5 border rounded-xl p-1">

            <div className="flex items-center justify-between rounded-xl bg-[#00000008] px-4 py-3 text-left dark:bg-dark-600">
              <div>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Stock quantity</p>
                <p className="mt-0.5 text-base font-medium text-meristem-grey-700 dark:text-white">
                  {order.quantity.toLocaleString()} shares
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Market price</p>
                <p className="mt-0.5 text-sm font-medium text-meristem-grey-700 dark:text-white">
                  ₦{formatNumber(order.marketPrice)}
                </p>
              </div>
            </div>

            <div className="px-4 text-left">
              <DetailRow label="Ticker" value={order.symbol} />
              <DetailRow label="Order Type" value={order.priceType} />
              <DetailRow label="Portfolio" value={order.portfolio} />
              <DetailRow label="Order reference" value={order.orderReference} />
              <DetailRow
                label="Date & time"
                value={order.placedAt.toLocaleString("en-NG", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              />
              <DetailRow
                label="Order status"
                value={
                  <Badge
                    variant="outline"
                    className="gap-1.5 rounded-lg border-transparent bg-mrpsl-orange-75 px-2.5 py-1 text-xs font-medium text-mrpsl-orange-150 dark:border-warning-300 dark:text-warning-300"
                  >
                    {/* <span className="size-1.5 rounded-full bg-warning dark:bg-warning-300" /> */}
                    Pending
                  </Badge>
                }
              />
              <DetailRow label="Estimated amount" value={`₦${formatNumber(order.estimatedAmount)}`} />
            </div>
          </div>
        </SideDialogBody>

        <SideDialogFooter className="space-y-2">
          <Button
            onClick={handleViewOpenOrders}
            className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90"
          >
            View open orders
          </Button>
          <Button
            onClick={onDone}
            variant="outline"
            className="h-12 w-full rounded-lg border-meristem-grey-200 text-sm font-medium text-meristem-grey-700 dark:border-dark-400 dark:text-dark-100"
          >
            Done
          </Button>
        </SideDialogFooter>
      </SideDialogContent>
    </SideDialog>
  );
}
