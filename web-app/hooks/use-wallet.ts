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

export const useWalletBalance = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { setWalletData } = useWalletStore();

  const query = useQuery<WalletBalanceResponse, ApiError>({
    queryKey: WALLET_QUERY_KEY,
    queryFn: walletApi.getBalance,
    enabled: isAuthenticated && !!user?.middlewareCustomerId,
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

export const useWalletTransactions = () => {
  const { isAuthenticated } = useAuthStore();
  const { walletId } = useWalletStore();

  return useQuery<WalletTransactionsResponse, ApiError>({
    queryKey: [...WALLET_TRANSACTIONS_KEY, walletId],
    queryFn: () => walletApi.getRecentTransactions(walletId!),
    enabled: isAuthenticated && !!walletId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useWallet = () => {
  const walletStore = useWalletStore();
  const { isLoading, error, refetch } = useWalletBalance();
  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    error: transactionsError,
  } = useWalletTransactions();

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
