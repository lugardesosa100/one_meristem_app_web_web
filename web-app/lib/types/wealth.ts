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
  /** Available tenor options in days (e.g. [30, 60, 90, 180, 365]) */
  daysArray?: number[];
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
  /** Whether the user has already subscribed to this plan */
  isSubscribed?: boolean;
  /** Whether this plan is unique (only one subscription allowed) */
  isUnique?: boolean;
  aboutDescription?: string;
  aboutHighlights?: string[];
  settings?: InvestmentPlanSettings;
  /** Backend core product ID used for fixed deposit preview/create */
  coreProductId?: string;
  /** Backend core fund ID used for fixed deposit preview/create */
  coreFundId?: string;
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

/* ── Fixed Deposit Preview ── */

export interface FixedDepositPreviewPayload {
  fundId: string;
  productId: string;
  effectiveDate: string;
  amount: number;
  tenorDays: number;
  customerId: string;
  reInvestmentPercentage: string;
}

export interface FixedDepositPreviewData {
  matures: string;
  tenor: string;
  maturity: string;
  rate: string;
  netInterest: string;
  grossInterest: string;
  reInvestmentPercentage: string;
}

export interface FixedDepositPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedDepositPreviewData;
  metadata: string;
}

/* ── Fixed Deposit Create ── */

export interface FixedDepositCreatePayload {
  productId: string;
  symplusAccountNo: string;
  date: string;
  tenorInDays: number;
  amount: number;
  rollover: string;
  reInvestmentPercentage: string;
}

export interface FixedDepositCreateData {
  reference: string;
}

export interface FixedDepositCreateResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedDepositCreateData;
  metadata: string;
}

/* ── Ethical Earnings Preview ── */

export interface EthicalEarningsPreviewPayload {
  fundId: string;
  productId: string;
  effectiveDate: string;
  amount: number;
  tenorDays: number;
}

export interface EthicalEarningsPreviewData {
  matures: string;
  tenor: string;
  maturity: string;
  rate: string;
  netInterest: string;
  grossInterest: string;
}

export interface EthicalEarningsPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: EthicalEarningsPreviewData;
  metadata: string;
}

/* ── Ethical Earnings Create ── */

export interface EthicalEarningsCreatePayload {
  productId: string;
  symplusAccountNo: string;
  date: string;
  tenorInDays: number;
  amount: number;
  rollover: string;
}

export interface EthicalEarningsCreateData {
  reference: string;
}

export interface EthicalEarningsCreateResponse {
  timestamp: string;
  status: string;
  message: string;
  data: EthicalEarningsCreateData;
  metadata: string;
}

export interface MyInvestmentActions {
  canWithdrawActive: boolean;
  canSetupRecurringDebits: boolean;
  canFundActive: boolean;
  penaltyOnEarlyWithdrawal: boolean;
  penaltyOnInterest: boolean;
  fundWithOtherInvestments: boolean;
}

export interface MyInvestmentItem {
  fundId: string;
  interestRate: number;
  investmentAdditionAmount: number;
  investmentAmount: number;
  isClosedYesNo: string;
  lastAccruedDate: string;
  maturityDate: string;
  maturityMandate: string;
  placementId: string;
  preLiquidationPenaltyRate: number;
  productDescription: string;
  productId: string;
  rolloverSequence: number;
  status: string;
  tenorDays: number;
  totalInterestPaidAmount: number;
  totalTaxPaidAmount: number;
  actions: MyInvestmentActions;
}

export interface MyInvestmentsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MyInvestmentItem[];
  metadata: string;
}
