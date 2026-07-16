import { axiosInstance } from "../axios";
import { useAuthStore, useWalletStore } from "@/store";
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
} from "../types/wallet";

const WALLET_BASE_URL = process.env.NEXT_PUBLIC_WALLET_API_BASE_URL;

interface CustomerHeaderOptions {
  customerId?: string;
}

function resolveCustomerHeaders(options?: CustomerHeaderOptions) {
  const middlewareCustomerId = useAuthStore.getState().user?.middlewareCustomerId;
  const customerId = options?.customerId ?? middlewareCustomerId;
  const walletId = useWalletStore.getState().walletId;

  return {
    ...(customerId && { "X-MERISTEM-CUSTOMER-ID": customerId }),
    ...(walletId && { "X-MERISTEM-WALLET-ID": walletId }),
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

  async getStatement(
    walletId: string,
    startDate: string,
    endDate: string,
    options?: CustomerHeaderOptions,
  ): Promise<WalletStatementResponse> {
    const response = await axiosInstance.get<WalletStatementResponse>(
      "wallets/transactions/statement",
      {
        baseURL: WALLET_BASE_URL,
        params: { startDate, endDate },
        headers: {
          ...resolveCustomerHeaders(options),
          "X-MERISTEM-WALLET-ID": walletId,
        },
      }
    );
    return response.data;
  },

  async getBanks(providerCode: string = "PAYSTACK", options?: CustomerHeaderOptions): Promise<BanksResponse> {
    const response = await axiosInstance.get<BanksResponse>("wallets/banks", {
      baseURL: WALLET_BASE_URL,
      params: { providerCode },
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async resolveAccount(
    payload: ResolveAccountRequest,
    options?: CustomerHeaderOptions,
  ): Promise<ResolveAccountResponse> {
    const response = await axiosInstance.post<ResolveAccountResponse>(
      "wallets/banks/resolve-account",
      {
        idNumber: payload.accountNumber,
        bankCode: payload.bankCode,
        country: payload.country ?? "NG",
      },
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },

  async getWithdrawalAccounts(options?: CustomerHeaderOptions): Promise<WithdrawalAccountsResponse> {
    const response = await axiosInstance.get<WithdrawalAccountsResponse>(
      "wallets/accounts/get-withdrawal-accounts",
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },

  async addBankAccount(
    payload: AddAccountNumberRequest,
    options?: CustomerHeaderOptions,
  ): Promise<UpdateResponse> {
    const response = await axiosInstance.post<UpdateResponse>(
      "wallets/accounts/add-account",
      payload,
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },

  async deleteBankAccount(accountNumber: string, options?: CustomerHeaderOptions): Promise<UpdateResponse> {
    const response = await axiosInstance.delete<UpdateResponse>(
      `wallets/accounts/remove-account/${accountNumber}`,
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },

  async withdraw(payload: WithdrawalRequest, options?: CustomerHeaderOptions): Promise<WithdrawalResponse> {
    const response = await axiosInstance.post<WithdrawalResponse>(
      "wallets/accounts/withdraw",
      payload,
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },

  async getWithdrawal(withdrawalId: number, options?: CustomerHeaderOptions): Promise<WithdrawalResponse> {
    const response = await axiosInstance.get<WithdrawalResponse>("wallets/accounts/withdraw", {
      baseURL: WALLET_BASE_URL,
      params: { withdrawalId },
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async initiateWithdrawal(
    payload: WithdrawalInitiationRequest,
    options?: CustomerHeaderOptions,
  ): Promise<UpdateResponse> {
    const response = await axiosInstance.post<UpdateResponse>(
      "wallets/accounts/withdraw/initiate",
      payload,
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },

  async verifyWithdrawal(
    payload: WithdrawalVerificationRequest,
    options?: CustomerHeaderOptions,
  ): Promise<UpdateResponse> {
    const response = await axiosInstance.post<UpdateResponse>(
      "wallets/accounts/withdraw/verify",
      payload,
      {
        baseURL: WALLET_BASE_URL,
        headers: resolveCustomerHeaders(options),
      }
    );
    return response.data;
  },
};
