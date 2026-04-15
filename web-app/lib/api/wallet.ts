import { axiosInstance } from "../axios";
import { useAuthStore } from "@/store";
import type {
  WalletBalanceResponse,
  WalletTransactionsResponse,
} from "../types/wallet";

const WALLET_BASE_URL = process.env.NEXT_PUBLIC_WALLET_API_BASE_URL;

export const walletApi = {
  async getBalance(): Promise<WalletBalanceResponse> {
    const middlewareCustomerId =
      useAuthStore.getState().user?.middlewareCustomerId;

    const response = await axiosInstance.get<WalletBalanceResponse>("wallets/accounts", {
      baseURL: WALLET_BASE_URL,
      headers: {
        ...(middlewareCustomerId && {
          "X-MERISTEM-CUSTOMER-ID": middlewareCustomerId,
        }),
      },
    });
    return response.data;
  },

  async getRecentTransactions(
    walletId: string
  ): Promise<WalletTransactionsResponse> {
    const middlewareCustomerId =
      useAuthStore.getState().user?.middlewareCustomerId;

    const response = await axiosInstance.get<WalletTransactionsResponse>(
      `wallets/transactions/recent`,
      // `wallets/transactions/recent/${walletId}`,
      {
        baseURL: WALLET_BASE_URL,
        headers: {
          ...(middlewareCustomerId && {
            "X-MERISTEM-CUSTOMER-ID": middlewareCustomerId,
          }),
          "X-MERISTEM-WALLET-ID": walletId,
        },
      }
    );
    return response.data;
  },
};
