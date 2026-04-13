import { create } from "zustand";
import type { InvestmentProduct } from "@/lib/types/wealth";

interface WealthState {
  investmentProducts: InvestmentProduct[];

  setInvestmentProducts: (products: InvestmentProduct[]) => void;
  clearWealth: () => void;
}

export const useWealthStore = create<WealthState>()((set) => ({
  investmentProducts: [],

  setInvestmentProducts: (products) =>
    set({ investmentProducts: products }),

  clearWealth: () =>
    set({ investmentProducts: [] }),
}));
