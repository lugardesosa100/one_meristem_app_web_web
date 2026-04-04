import { axiosInstance } from "../axios";
import type {
  InvestmentPlansResponse,
  InvestmentPlanDetailsResponse,
  FixedDepositPreviewPayload,
  FixedDepositPreviewResponse,
  FixedDepositCreatePayload,
  FixedDepositCreateResponse,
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
      {...payload, date: "2025-12-21" },
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },
};
