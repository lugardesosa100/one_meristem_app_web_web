import { axiosInstance } from "../axios";
import { useAuthStore, useWalletStore } from "@/store";
import type {
  LifestyleTransactionResponse,
  TransactionInitiateRequest,
  TransactionVerifyRequest,
  TransactionActionResponse,
  PurchaseAirtimePayload,
  DataPlansResponse,
  BuyDataPayload,
  ElectricityProvidersResponse,
  ValidateElectricityPayload,
  ValidateElectricityResponse,
  BuyElectricityPayload,
  CableProductsResponse,
  DstvGotvProvider,
  ValidateDstvGotvPayload,
  ValidateDstvGotvResponse,
  BuyDstvGotvPayload,
  ValidateStartimesPayload,
  ValidateStartimesResponse,
  BuyStartimesPayload,
} from "../types/lifestyle";

const LIFESTYLE_BASE_URL = process.env.NEXT_PUBLIC_LIFESTYLE_API_BASE_URL;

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

export const lifestyleApi = {
  // Transaction processing (initiate / verify) — shared across every lifestyle purchase
  async initiateTransaction(payload: TransactionInitiateRequest): Promise<TransactionActionResponse> {
    const response = await axiosInstance.post<TransactionActionResponse>("transaction/initiate", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async verifyTransaction(payload: TransactionVerifyRequest): Promise<TransactionActionResponse> {
    const response = await axiosInstance.post<TransactionActionResponse>("transaction/verify", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  // Airtime
  async buyAirtime(payload: PurchaseAirtimePayload): Promise<LifestyleTransactionResponse> {
    const response = await axiosInstance.post<LifestyleTransactionResponse>("bills/airtime", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  // Data
  async getDataPlans(network: string): Promise<DataPlansResponse> {
    const response = await axiosInstance.get<DataPlansResponse>("bills/dataplans", {
      baseURL: LIFESTYLE_BASE_URL,
      params: { network },
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async buyData(payload: BuyDataPayload): Promise<LifestyleTransactionResponse> {
    const response = await axiosInstance.post<LifestyleTransactionResponse>("bills/buy-data", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  // Electricity
  async getElectricityProviders(): Promise<ElectricityProvidersResponse> {
    const response = await axiosInstance.get<ElectricityProvidersResponse>("bills/get-electricty-products", {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async validateElectricity(payload: ValidateElectricityPayload): Promise<ValidateElectricityResponse> {
    const response = await axiosInstance.post<ValidateElectricityResponse>("bills/validate-electricty", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async buyElectricity(payload: BuyElectricityPayload): Promise<LifestyleTransactionResponse> {
    const response = await axiosInstance.post<LifestyleTransactionResponse>(
      "bills/buy-electricity-products",
      payload,
      { baseURL: LIFESTYLE_BASE_URL, headers: resolveCustomerHeaders() }
    );
    return response.data;
  },

  // Cable TV — DSTV / GOTV
  async getDstvGotvProducts(cableTV: DstvGotvProvider): Promise<CableProductsResponse> {
    const response = await axiosInstance.get<CableProductsResponse>("bills/get-dstv-gotv-products", {
      baseURL: LIFESTYLE_BASE_URL,
      params: { cableTV },
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async validateDstvGotv(payload: ValidateDstvGotvPayload): Promise<ValidateDstvGotvResponse> {
    const response = await axiosInstance.post<ValidateDstvGotvResponse>("bills/validate-dstv-gotv", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async buyDstvGotv(payload: BuyDstvGotvPayload): Promise<LifestyleTransactionResponse> {
    const response = await axiosInstance.post<LifestyleTransactionResponse>(
      "bills/buy-dstv-gotv-products",
      payload,
      { baseURL: LIFESTYLE_BASE_URL, headers: resolveCustomerHeaders() }
    );
    return response.data;
  },

  // Cable TV — Startimes
  async getStartimesProducts(): Promise<CableProductsResponse> {
    const response = await axiosInstance.get<CableProductsResponse>("bills/get-startimes-products", {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async validateStartimes(payload: ValidateStartimesPayload): Promise<ValidateStartimesResponse> {
    const response = await axiosInstance.post<ValidateStartimesResponse>("bills/validate-startimes", payload, {
      baseURL: LIFESTYLE_BASE_URL,
      headers: resolveCustomerHeaders(),
    });
    return response.data;
  },

  async buyStartimes(payload: BuyStartimesPayload): Promise<LifestyleTransactionResponse> {
    const response = await axiosInstance.post<LifestyleTransactionResponse>(
      "bills/buy-startimes-products",
      payload,
      { baseURL: LIFESTYLE_BASE_URL, headers: resolveCustomerHeaders() }
    );
    return response.data;
  },
};
