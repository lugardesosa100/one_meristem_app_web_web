"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatNumber } from "@/lib/utils";
import { useMarketStatus } from "@/hooks/use-market-status";
import { OrderDurationSelect } from "./order-duration-select";
import { MarketClosedDialog } from "./market-closed-dialog";
import {
  OrderPreviewDialog,
  OrderPlacedDialog,
  type OrderSummary,
  type PlacedOrder,
} from "./order-preview-dialog";
import { ShareReferralDialog, hasReferralDialogBeenDismissed } from "./share-referral-dialog";

const PORTFOLIO_OPTIONS = ["Default portfolio", "Margin portfolio"] as const;
const TRANSACTION_FEE = 1500;
const MOCK_SHARES_HELD: Record<string, number> = {
  FCMB: 145500,
  GTCO: 62000,
};

type OrderType = "Buy" | "Sell";
type PriceMode = "Market" | "Limit";

interface TradeOrderPanelProps {
  symbol: string;
  stockName: string;
  logo: string;
  price: number;
  initialOrderType?: OrderType;
}

export function TradeOrderPanel({ symbol, stockName, logo, price, initialOrderType }: TradeOrderPanelProps) {
  const isMarketOpen = useMarketStatus();

  const [orderType, setOrderType] = useState<OrderType>(initialOrderType ?? "Buy");
  const [quantity, setQuantity] = useState("");
  const [portfolio, setPortfolio] = useState<string>(PORTFOLIO_OPTIONS[0]);
  const [priceMode, setPriceMode] = useState<PriceMode>("Market");
  const [limitPrice, setLimitPrice] = useState("");
  const [orderDuration, setOrderDuration] = useState("");

  const [marketClosedOpen, setMarketClosedOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [placedOpen, setPlacedOpen] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);

  const numericQuantity = parseInt(quantity, 10) || 0;
  const sharesHeld = MOCK_SHARES_HELD[symbol] ?? 0;
  const effectivePrice = priceMode === "Limit" && limitPrice ? parseFloat(limitPrice) || 0 : price;
  const estimatedAmount = numericQuantity * effectivePrice;

  const quantityError = useMemo(() => {
    if (numericQuantity === 0) return null;
    if (orderType === "Sell" && numericQuantity > sharesHeld) {
      return `You only hold ${sharesHeld.toLocaleString()} shares`;
    }
    return null;
  }, [numericQuantity, orderType, sharesHeld]);

  const isFormValid =
    numericQuantity > 0 &&
    !quantityError &&
    !!orderDuration &&
    (priceMode === "Market" || (priceMode === "Limit" && parseFloat(limitPrice) > 0));

  const resetForm = () => {
    setOrderType("Buy");
    setQuantity("");
    setPortfolio(PORTFOLIO_OPTIONS[0]);
    setPriceMode("Market");
    setLimitPrice("");
    setOrderDuration("");
  };

  const handlePreviewOrder = () => {
    if (!isFormValid) return;
    if (!isMarketOpen && priceMode === "Market") {
      setMarketClosedOpen(true);
      return;
    }
    setPreviewOpen(true);
  };

  const handleProceedWithLimitOrder = () => {
    setPriceMode("Limit");
    setMarketClosedOpen(false);
  };

  const orderSummary: OrderSummary = {
    symbol,
    stockName,
    logo,
    quantity: numericQuantity,
    orderType,
    priceType: priceMode === "Market" ? "Market Order" : "Limit Order",
    portfolio,
    orderDuration,
    transactionCharges: TRANSACTION_FEE,
    estimatedAmount,
  };

  const handleConfirmOrder = () => {
    setPreviewOpen(false);
    setPlacedOrder({
      ...orderSummary,
      marketPrice: price,
      orderReference: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      placedAt: new Date(),
    });
    setPlacedOpen(true);
  };

  const handleDone = () => {
    setPlacedOpen(false);
    resetForm();
    if (!hasReferralDialogBeenDismissed()) {
      setTimeout(() => setReferralOpen(true), 300);
    }
  };

  return (
    <>
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
            Order Type
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(["Buy", "Sell"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrderType(type)}
                className={cn(
                  "flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm font-medium transition-colors",
                  orderType === type
                    ? "border-msbl-green-750 bg-msbl-green-25 text-meristem-grey-700 dark:border-msbl-green dark:bg-msbl-green/10 dark:text-white"
                    : "border-meristem-grey-150 text-meristem-grey-700 dark:border-dark-500 dark:text-white"
                )}
              >
                {type}
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border-2",
                    orderType === type
                      ? "border-msbl-green-750 dark:border-msbl-green"
                      : "border-meristem-grey-200 dark:border-dark-400"
                  )}
                >
                  {orderType === type && (
                    <span className="size-2 rounded-full bg-msbl-green-750 dark:bg-msbl-green" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex w-full items-center gap-3 rounded-xl border border-meristem-grey-150 p-3 text-left dark:border-dark-500">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
            <Image src={logo} alt={symbol} width={36} height={36} className="size-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">{symbol}</p>
            <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">{stockName}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Current price</p>
            <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
              ₦{formatNumber(price)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-meristem-grey-500 dark:text-dark-100">
              Enter stock quantity
            </label>
            <div className="text-right">
              <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Shares Held</p>
              <p className="text-xs font-medium text-meristem-grey-700 dark:text-white">
                {sharesHeld.toLocaleString()}
              </p>
            </div>
          </div>
          <input
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "" || /^\d*$/.test(value)) setQuantity(value);
            }}
            placeholder="0"
            className="mt-1 w-full bg-transparent text-2xl font-semibold text-meristem-grey-700 outline-none placeholder:text-meristem-grey-200 dark:text-white"
          />
          <p className="mt-1 text-xs text-meristem-grey-400 dark:text-dark-200">
            ~₦{formatNumber(estimatedAmount)}
          </p>
          {quantityError && <p className="mt-1 text-xs text-error">{quantityError}</p>}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
            Selected Portfolio
          </label>
          <Select value={portfolio} onValueChange={setPortfolio}>
            <SelectTrigger className="h-12 w-full rounded-md border-meristem-grey-150 bg-white px-4 text-sm font-medium text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PORTFOLIO_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
            Order Type
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPriceMode("Market")}
              className={cn(
                "flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors",
                priceMode === "Market"
                  ? "border-msbl-green-750 bg-msbl-green-25 dark:border-msbl-green dark:bg-msbl-green/10"
                  : "border-meristem-grey-150 dark:border-dark-500"
              )}
            >
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Market</p>
                <p className="text-xs whitespace-nowrap text-meristem-grey-400 dark:text-dark-200">
                  Buy at the best available price
                </p>
              </div>
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                  priceMode === "Market"
                    ? "border-msbl-green-750 dark:border-msbl-green"
                    : "border-meristem-grey-200 dark:border-dark-400"
                )}
              >
                {priceMode === "Market" && (
                  <span className="size-2 rounded-full bg-msbl-green-750 dark:bg-msbl-green" />
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPriceMode("Limit")}
              className={cn(
                "flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors",
                priceMode === "Limit"
                  ? "border-msbl-green-750 bg-msbl-green-25 dark:border-msbl-green dark:bg-msbl-green/10"
                  : "border-meristem-grey-150 dark:border-dark-500"
              )}
            >
              <div>
                <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">Limit</p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Execute at your price
                </p>
              </div>
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                  priceMode === "Limit"
                    ? "border-msbl-green-750 dark:border-msbl-green"
                    : "border-meristem-grey-200 dark:border-dark-400"
                )}
              >
                {priceMode === "Limit" && (
                  <span className="size-2 rounded-full bg-msbl-green-750 dark:bg-msbl-green" />
                )}
              </span>
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
            Order Duration
          </label>
          <p className="mb-2 text-xs font-light text-meristem-grey-400 dark:text-dark-200">
            If no buyer/seller meets your price, it will automatically expire.
          </p>
          <OrderDurationSelect value={orderDuration} onValueChange={setOrderDuration} />
        </div>

        {priceMode === "Limit" && (
          <div>
            <label className="mb-2 block text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
              Limit Price
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={limitPrice}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "" || /^\d*\.?\d*$/.test(value)) setLimitPrice(value);
              }}
              placeholder="0.00"
              className="h-12 w-full rounded-xl border border-meristem-grey-150 bg-white px-4 text-sm font-medium text-meristem-grey-700 outline-none dark:border-dark-400 dark:bg-dark-650 dark:text-white"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handlePreviewOrder}
          disabled={!isFormValid}
          className={cn(
            "h-12 w-full rounded-lg text-sm font-medium transition-all",
            isFormValid
              ? "bg-dark-750 text-white hover:bg-dark-750/90 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90"
              : "cursor-not-allowed bg-dark-125 text-white dark:bg-dark-500 dark:text-meristem-grey-300"
          )}
        >
          Preview Order
        </button>
      </div>

      <MarketClosedDialog
        open={marketClosedOpen}
        onOpenChange={setMarketClosedOpen}
        onProceedWithLimitOrder={handleProceedWithLimitOrder}
      />

      <OrderPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        order={orderSummary}
        onConfirm={handleConfirmOrder}
      />

      <OrderPlacedDialog open={placedOpen} onOpenChange={setPlacedOpen} order={placedOrder} onDone={handleDone} />

      <ShareReferralDialog open={referralOpen} onOpenChange={setReferralOpen} referralCode="7KX92" />
    </>
  );
}
