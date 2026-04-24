import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { walletApi } from "@/lib/api/wallet";
import { useWalletStore } from "@/store";
import { useAuthStore } from "@/store";
import type {
  WalletBalanceResponse,
  WalletTransactionsResponse,
} from "@/lib/types/wallet";
import type { ApiError } from "@/lib/axios";

export const WALLET_QUERY_KEY = ["wallet", "balance"] as const;
export const WALLET_TRANSACTIONS_KEY = ["wallet", "transactions"] as const;

export const useWalletBalance = (customerId?: string) => {
  const { isAuthenticated, user } = useAuthStore();
  const { setWalletData } = useWalletStore();
  const resolvedCustomerId = customerId ?? user?.middlewareCustomerId ?? null;

  const query = useQuery<WalletBalanceResponse, ApiError>({
    queryKey: [...WALLET_QUERY_KEY, resolvedCustomerId],
    queryFn: () => walletApi.getBalance({ customerId }),
    enabled: isAuthenticated && !!resolvedCustomerId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    if (query.data?.data?.length) {
      const wallet = query.data.data[0];
      setWalletData({
        walletId: wallet.walletId,
        symplusAccountNo: wallet.symplusAccountNo,
        bankAccountDetails: wallet.bankAccountDetails,
        availableBalance: wallet.availableBalance,
        currency: wallet.currency,
        status: wallet.status,
      });
    }
  }, [query.data, setWalletData]);

  return query;
};

export const useWalletTransactions = (customerId?: string) => {
  const { isAuthenticated, user } = useAuthStore();
  const { walletId } = useWalletStore();
  const resolvedCustomerId = customerId ?? user?.middlewareCustomerId ?? null;

  return useQuery<WalletTransactionsResponse, ApiError>({
    queryKey: [...WALLET_TRANSACTIONS_KEY, walletId, resolvedCustomerId],
    queryFn: () => walletApi.getRecentTransactions(walletId!, { customerId }),
    enabled: isAuthenticated && !!walletId && !!resolvedCustomerId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useWallet = (customerId?: string) => {
  const walletStore = useWalletStore();
  const { isLoading, error, refetch } = useWalletBalance(customerId);
  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    error: transactionsError,
  } = useWalletTransactions(customerId);

  return {
    ...walletStore,
    isLoading,
    error,
    refetch,
    transactions: transactionsData?.data ?? [],
    isTransactionsLoading,
    transactionsError,
  };
};
