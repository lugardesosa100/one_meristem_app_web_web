import { axiosInstance } from "../axios";
import type {
  InvestmentPlansResponse,
  InvestmentPlanDetailsResponse,
  FixedDepositPreviewPayload,
  FixedDepositPreviewResponse,
  FixedDepositCreatePayload,
  FixedDepositCreateResponse,
  EthicalEarningsPreviewPayload,
  EthicalEarningsPreviewResponse,
  EthicalEarningsCreatePayload,
  EthicalEarningsCreateResponse,
  MyInvestmentsResponse,
} from "../types/wealth";

const WEALTH_BASE_URL = process.env.NEXT_PUBLIC_WEALTH_API_BASE_URL;

export const wealthApi = {
  async getInvestmentPlans(): Promise<InvestmentPlansResponse> {
    const response = await axiosInstance.get<InvestmentPlansResponse>(
      "investment-plans",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getPlanDetails(uuid: string): Promise<InvestmentPlanDetailsResponse> {
    const response = await axiosInstance.get<InvestmentPlanDetailsResponse>(
      "investment-plans/details",
      { baseURL: WEALTH_BASE_URL, params: { uuid } },
    );
    return response.data;
  },

  async previewFixedDeposit(
    payload: FixedDepositPreviewPayload,
  ): Promise<FixedDepositPreviewResponse> {
    const response = await axiosInstance.post<FixedDepositPreviewResponse>(
      "fixed-deposits/preview",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async createFixedDeposit(
    payload: FixedDepositCreatePayload,
  ): Promise<FixedDepositCreateResponse> {
    const response = await axiosInstance.post<FixedDepositCreateResponse>(
      "fixed-deposits/create",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async previewEthicalEarnings(
    payload: EthicalEarningsPreviewPayload,
  ): Promise<EthicalEarningsPreviewResponse> {
    const response = await axiosInstance.post<EthicalEarningsPreviewResponse>(
      "ethical-earnings/preview",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async createEthicalEarnings(
    payload: EthicalEarningsCreatePayload,
  ): Promise<EthicalEarningsCreateResponse> {
    const response = await axiosInstance.post<EthicalEarningsCreateResponse>(
      "ethical-earnings/create",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getMyInvestments(): Promise<MyInvestmentsResponse> {
    const response = await axiosInstance.get<MyInvestmentsResponse>(
      "investments",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },
};
