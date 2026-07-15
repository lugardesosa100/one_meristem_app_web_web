import { axiosInstance } from "../axios";

/* ------------------------------------------------------------------ */
/*  Request                                                            */
/* ------------------------------------------------------------------ */

export interface RiskAppetitePayload {
  primaryGoal: string;
  ageBracket: string;
  timeHorizon: string;
  lossReaction: string;
  riskToleranceStatement: string;
  investmentKnowledge: string;
  incomeStability: string;
  liquidityNeed: string;
  currencyPreference: string;
  shariahPreference: string;
  esgPreference: string;
  retirementObjective: string;
}

/* ------------------------------------------------------------------ */
/*  Response                                                           */
/* ------------------------------------------------------------------ */

export interface RiskAppetiteData {
  profile: string;
  conventionalProducts: string[];
  shariaEsgProducts: string[];
}

export interface RiskAppetiteResponse {
  timestamp: string;
  status: string;
  message: string;
  data: RiskAppetiteData;
  metadata: Record<string, unknown>;
}

/* ------------------------------------------------------------------ */
/*  API                                                                */
/* ------------------------------------------------------------------ */

export const riskAppetiteApi = {
  async get(): Promise<RiskAppetiteResponse> {
    const response = await axiosInstance.get<RiskAppetiteResponse>(
      "users/risk-appetite",
    );
    return response.data;
  },

  async createOrUpdate(
    payload: RiskAppetitePayload,
  ): Promise<RiskAppetiteResponse> {
    const response = await axiosInstance.put<RiskAppetiteResponse>(
      "users/risk-appetite",
      payload,
    );
    return response.data;
  },
};
