import { axiosInstance } from "../axios";
import type { InvestmentPlansResponse, InvestmentPlanDetailsResponse } from "../types/wealth";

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
};
