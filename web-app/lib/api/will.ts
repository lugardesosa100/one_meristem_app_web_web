import { axiosInstance } from "../axios";
import { useAuthStore } from "@/store";
import type {
  PfaListResponse,
  BeneficiariesResponse,
  BeneficiaryResponse,
  AddBeneficiaryPayload,
  BankDetailsResponse,
  BankDetailResponse,
  AddBankDetailPayload,
  ExecutorsResponse,
  ExecutorResponse,
  AddExecutorPayload,
  SharesResponse,
  ShareResponse,
  AddSharePayload,
  WillDeleteResponse,
  WillApplicationResponse,
  WillApplicationsResponse,
  SavePersonalInfoPayload,
  SaveAssetDetailsPayload,
  SaveBeneficiariesStagePayload,
  CheckoutPayload,
} from "../types/will";

const TRUSTEES_API_BASE_URL = process.env.NEXT_PUBLIC_TRUSTEES_API_BASE_URL;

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

export const willApi = {
  async getPfaList(): Promise<PfaListResponse> {
    const response = await axiosInstance.get<PfaListResponse>("will/pfa", {
      baseURL: TRUSTEES_API_BASE_URL,
    });
    return response.data;
  },

  /* ── Beneficiaries ── */

  async getBeneficiaries(options?: CustomerHeaderOptions): Promise<BeneficiariesResponse> {
    const response = await axiosInstance.get<BeneficiariesResponse>("profile/beneficiaries", {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async addBeneficiary(
    payload: AddBeneficiaryPayload,
    options?: CustomerHeaderOptions,
  ): Promise<BeneficiaryResponse> {
    const response = await axiosInstance.post<BeneficiaryResponse>("profile/beneficiaries", payload, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async deleteBeneficiary(id: number, options?: CustomerHeaderOptions): Promise<WillDeleteResponse> {
    const response = await axiosInstance.delete<WillDeleteResponse>(`profile/beneficiaries/${id}`, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  /* ── Bank Details ── */

  async getBankDetails(options?: CustomerHeaderOptions): Promise<BankDetailsResponse> {
    const response = await axiosInstance.get<BankDetailsResponse>("profile/bank-details", {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async addBankDetail(
    payload: AddBankDetailPayload,
    options?: CustomerHeaderOptions,
  ): Promise<BankDetailResponse> {
    const response = await axiosInstance.post<BankDetailResponse>("profile/bank-details", payload, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async deleteBankDetail(id: number, options?: CustomerHeaderOptions): Promise<WillDeleteResponse> {
    const response = await axiosInstance.delete<WillDeleteResponse>(`profile/bank-details/${id}`, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  /* ── Executors ── */

  async getExecutors(options?: CustomerHeaderOptions): Promise<ExecutorsResponse> {
    const response = await axiosInstance.get<ExecutorsResponse>("profile/executors", {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async addExecutor(
    payload: AddExecutorPayload,
    options?: CustomerHeaderOptions,
  ): Promise<ExecutorResponse> {
    const response = await axiosInstance.post<ExecutorResponse>("profile/executors", payload, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async deleteExecutor(id: number, options?: CustomerHeaderOptions): Promise<WillDeleteResponse> {
    const response = await axiosInstance.delete<WillDeleteResponse>(`profile/executors/${id}`, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  /* ── Shares ── */

  async getShares(options?: CustomerHeaderOptions): Promise<SharesResponse> {
    const response = await axiosInstance.get<SharesResponse>("profile/shares", {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async addShare(payload: AddSharePayload, options?: CustomerHeaderOptions): Promise<ShareResponse> {
    const response = await axiosInstance.post<ShareResponse>("profile/shares", payload, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async deleteShare(id: number, options?: CustomerHeaderOptions): Promise<WillDeleteResponse> {
    const response = await axiosInstance.delete<WillDeleteResponse>(`profile/shares/${id}`, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  /* ── Will Application (staged Simple Will flow) ── */

  async getApplications(options?: CustomerHeaderOptions): Promise<WillApplicationsResponse> {
    const response = await axiosInstance.get<WillApplicationsResponse>("will", {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async getApplication(
    uuid: string,
    options?: CustomerHeaderOptions,
  ): Promise<WillApplicationResponse> {
    const response = await axiosInstance.get<WillApplicationResponse>(`will/${uuid}`, {
      baseURL: TRUSTEES_API_BASE_URL,
      headers: resolveCustomerHeaders(options),
    });
    return response.data;
  },

  async initiateWill(options?: CustomerHeaderOptions): Promise<WillApplicationResponse> {
    const response = await axiosInstance.post<WillApplicationResponse>(
      "will/initiate",
      {},
      { baseURL: TRUSTEES_API_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async savePersonalInfo(
    uuid: string,
    payload: SavePersonalInfoPayload,
    options?: CustomerHeaderOptions,
  ): Promise<WillApplicationResponse> {
    const response = await axiosInstance.post<WillApplicationResponse>(
      `will/${uuid}/personal-info`,
      payload,
      { baseURL: TRUSTEES_API_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async saveAssetDetails(
    uuid: string,
    payload: SaveAssetDetailsPayload,
    options?: CustomerHeaderOptions,
  ): Promise<WillApplicationResponse> {
    const response = await axiosInstance.post<WillApplicationResponse>(
      `will/${uuid}/asset-details`,
      payload,
      { baseURL: TRUSTEES_API_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async saveBeneficiariesStage(
    uuid: string,
    payload: SaveBeneficiariesStagePayload,
    options?: CustomerHeaderOptions,
  ): Promise<WillApplicationResponse> {
    const response = await axiosInstance.post<WillApplicationResponse>(
      `will/${uuid}/beneficiaries`,
      payload,
      { baseURL: TRUSTEES_API_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async checkoutWill(
    uuid: string,
    payload: CheckoutPayload,
    options?: CustomerHeaderOptions,
  ): Promise<WillApplicationResponse> {
    const response = await axiosInstance.post<WillApplicationResponse>(
      `will/${uuid}/checkout`,
      payload,
      { baseURL: TRUSTEES_API_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },
};
