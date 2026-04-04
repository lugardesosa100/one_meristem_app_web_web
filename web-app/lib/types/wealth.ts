export interface InvestmentPlanSettings {
  id: number;
  interest?: number;
  effectiveYield?: number;
  grossYield?: number;
  processingFeePercentage?: number;
  minimumInvestment?: number;
  minimumTenureDays?: number;
  maximumTenureDays?: number;
  rateOfReturn?: string;
  investmentDenomination?: string;
  riskLevel?: string;
  minimumRecurringAmount?: number;
  returnsType?: string;
  computeType?: string;
  bid?: number;
  offer?: number;
  minimumUnits?: number;
  minimumRecurringUnits?: number;
  minimumTopupAmount?: number;
  minimumTopupUnits?: number;
  canWithdrawActive?: boolean;
  canSetupRecurringDebits?: boolean;
  canFundActive?: boolean;
  penaltyOnEarlyWithdrawal?: boolean;
  penaltyOnInterest?: boolean;
  penaltyPercentage?: number;
  fundWithOtherInvestments?: boolean;
}

export interface InvestmentPlan {
  id: number;
  name: string;
  uuid: string;
  slug: string;
  shortName?: string;
  description?: string;
  videoUrl?: string;
  position: number;
  isActive: boolean;
  aboutDescription?: string;
  aboutHighlights?: string[];
  settings?: InvestmentPlanSettings;
}

export interface InvestmentProduct {
  id: number;
  name: string;
  uuid: string;
  slug: string;
  supportedCurrency: string;
  description: string;
  position: number;
  isActive: boolean;
  plans: InvestmentPlan[];
}

export interface InvestmentPlansResponse {
  timestamp: string;
  status: string;
  message: string;
  data: InvestmentProduct[];
}

export interface InvestmentPlanDetailsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: InvestmentPlan;
}
