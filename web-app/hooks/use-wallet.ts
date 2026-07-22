import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { walletApi } from "@/lib/api/wallet";
import { useWalletStore } from "@/store";
import { useAuthStore } from "@/store";
import type {
  WalletBalanceResponse,
  WalletTransactionsResponse,
  WalletStatementResponse,
  BanksResponse,
  ResolveAccountRequest,
  ResolveAccountResponse,
  WithdrawalAccountsResponse,
  AddAccountNumberRequest,
  UpdateResponse,
  WithdrawalRequest,
  WithdrawalResponse,
  WithdrawalInitiationRequest,
  WithdrawalVerificationRequest,
} from "@/lib/types/wallet";
import { handleApiError, type ApiError } from "@/lib/axios";
import { toast } from "sonner";

export const WALLET_QUERY_KEY = ["wallet", "balance"] as const;
export const WALLET_TRANSACTIONS_KEY = ["wallet", "transactions"] as const;
export const WALLET_BANKS_KEY = ["wallet", "banks"] as const;
export const WALLET_WITHDRAWAL_ACCOUNTS_KEY = ["wallet", "withdrawal-accounts"] as const;
export const WALLET_WITHDRAWAL_KEY = ["wallet", "withdrawal"] as const;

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
    if (query.data?.data) {
      const wallet = query.data.data;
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

export const useWalletStatement = (customerId?: string) => {
  const { walletId } = useWalletStore();

  return useMutation<WalletStatementResponse, ApiError, { startDate: string; endDate: string }>({
    mutationFn: ({ startDate, endDate }) =>
      walletApi.getStatement(walletId!, startDate, endDate, { customerId }),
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

export const useBanks = (providerCode: string = "PAYSTACK") => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<BanksResponse, ApiError>({
    queryKey: [...WALLET_BANKS_KEY, providerCode],
    queryFn: () => walletApi.getBanks(providerCode),
    enabled: isAuthenticated,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};

export const useWithdrawalAccounts = () => {
  const { isAuthenticated, user } = useAuthStore();

  return useQuery<WithdrawalAccountsResponse, ApiError>({
    queryKey: [...WALLET_WITHDRAWAL_ACCOUNTS_KEY, user?.middlewareCustomerId ?? null],
    queryFn: () => walletApi.getWithdrawalAccounts(),
    enabled: isAuthenticated && !!user?.middlewareCustomerId,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useResolveAccount = () => {
  return useMutation<ResolveAccountResponse, ApiError, ResolveAccountRequest>({
    mutationFn: (payload) => walletApi.resolveAccount(payload),
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useAddBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateResponse, ApiError, AddAccountNumberRequest>({
    mutationFn: (payload) => walletApi.addBankAccount(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WALLET_WITHDRAWAL_ACCOUNTS_KEY });
      queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEY });
      toast.success("Bank account added successfully.");
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useDeleteBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateResponse, ApiError, string>({
    mutationFn: (accountNumber) => walletApi.deleteBankAccount(accountNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WALLET_WITHDRAWAL_ACCOUNTS_KEY });
      toast.success("Bank account removed.");
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useWithdrawWallet = () => {
  return useMutation<WithdrawalResponse, ApiError, WithdrawalRequest>({
    mutationFn: (payload) => walletApi.withdraw(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useWithdrawal = (withdrawalId: number | null) => {
  return useQuery<WithdrawalResponse, ApiError>({
    queryKey: [...WALLET_WITHDRAWAL_KEY, withdrawalId],
    queryFn: () => walletApi.getWithdrawal(withdrawalId!),
    enabled: !!withdrawalId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useInitiateWithdrawal = () => {
  return useMutation<UpdateResponse, ApiError, WithdrawalInitiationRequest>({
    mutationFn: (payload) => walletApi.initiateWithdrawal(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useVerifyWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateResponse, ApiError, WithdrawalVerificationRequest>({
    mutationFn: (payload) => walletApi.verifyWithdrawal(payload),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEY });
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};
