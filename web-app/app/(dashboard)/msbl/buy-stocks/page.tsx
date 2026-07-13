import { Suspense } from "react";
import { BuyStocksContent } from "@/components/dashboard/pages/buy-stocks-content";

export default function BuyStocksPage() {
  return (
    <Suspense>
      <BuyStocksContent />
    </Suspense>
  );
}
