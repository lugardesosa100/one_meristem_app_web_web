import { axiosInstance } from "../axios";
import { useAuthStore } from "@/store";
import type {
  WalletBalanceResponse,
  WalletTransactionsResponse,
} from "../types/wallet";

const WALLET_BASE_URL = process.env.NEXT_PUBLIC_WALLET_API_BASE_URL;

interface CustomerHeaderOptions {
  customerId?: string;
}

function resolveCustomerHeaders(options?: CustomerHeaderOptions) {
  const middlewareCustomerId = useAuthStore.getState().user?.middlewareCustomerId;
  const customerId = options?.customerId ?? middlewareCustomerId;

  return {
    ...(customerId && { "X-MERISTEM-CUSTOMER-ID": customerId }),
  };
}

export const walletApi = {
  async getBalance(options?: CustomerHeaderOptions): Promise<WalletBalanceResponse> {
    const response = await axiosInstance.get<WalletBalanceResponse>("wallets/accounts", {
      baseURL: WALLET_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async getRecentTransactions(
    walletId: string,
    options?: CustomerHeaderOptions,
  ): Promise<WalletTransactionsResponse> {
    const response = await axiosInstance.get<WalletTransactionsResponse>(
      `wallets/transactions/recent`,
      {
        baseURL: WALLET_BASE_URL,
        headers: {
          ...resolveCustomerHeaders(options),
          "X-MERISTEM-WALLET-ID": walletId,
        },
      }
    );
    return response.data;
  },
};
