import { create } from "zustand";
import type { BankAccountDetail } from "@/lib/types/wallet";

interface WalletState {
  walletId: string | null;
  symplusAccountNo: string | null;
  bankAccountDetails: BankAccountDetail[];
  availableBalance: number;
  currency: string;
  status: string | null;

  setWalletData: (data: {
    walletId: string;
    symplusAccountNo: string;
    bankAccountDetails: BankAccountDetail[];
    availableBalance: number;
    currency: string;
    status: string | null;
  }) => void;
  updateBalance: (balance: number) => void;
  clearWallet: () => void;
}

export const useWalletStore = create<WalletState>()((set) => ({
  walletId: null,
  symplusAccountNo: null,
  bankAccountDetails: [],
  availableBalance: 0,
  currency: "NGN",
  status: null,

  setWalletData: (data) =>
    set({
      walletId: data.walletId,
      symplusAccountNo: data.symplusAccountNo,
      bankAccountDetails: data.bankAccountDetails,
      availableBalance: data.availableBalance,
      currency: data.currency,
      status: data.status,
    }),

  updateBalance: (balance) => set({ availableBalance: balance }),

  clearWallet: () =>
    set({
      walletId: null,
      symplusAccountNo: null,
      bankAccountDetails: [],
      availableBalance: 0,
      currency: "NGN",
      status: null,
    }),
}));
