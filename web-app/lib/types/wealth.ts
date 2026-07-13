/* ── Portfolio Position ── */

export interface PortfolioPosition {
  moduleName: string;
  currencyId: string;
  currencyName: string;
  netWorthAmount: number;
}

export interface PortfolioPositionData {
  positions: PortfolioPosition[];
}

export interface PortfolioPositionResponse {
  timestamp: string;
  status: number;
  message: string;
  data: PortfolioPositionData;
  metadata: string;
}

/* ── Portfolio Position By Module ── */

export interface PortfolioPositionByModuleGroup {
  productId: string;
  productName: string;
  totalBalance: number;
  totalValue: number;
}

export interface PortfolioPositionByModuleData {
  totalBalance: number;
  totalValue: number;
  groups: PortfolioPositionByModuleGroup[];
}

export interface PortfolioPositionByModuleResponse {
  timestamp: string;
  status: number;
  message: string;
  data: PortfolioPositionByModuleData;
  metadata: string;
}

/* ── Portfolio Recent Activity ── */

export interface PortfolioActivityItem {
  customerId: string;
  type: string;
  description: string;
  amount: number;
  timestamp: string;
}

export interface PortfolioRecentActivityResponse {
  timestamp: string;
  status: string;
  message: string;
  data: PortfolioActivityItem[];
  metadata: string;
}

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
  /** Only populated for the commercial-paper plan */
  issuers?: IssuerResponse[];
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

/* ── Commercial Paper ── */

/** One tenor/maturity offering under an issuer — the actual purchasable unit */
export interface SeriesResponse {
  id?: number;
  seriesName?: string;
  /** Becomes the productId used in preview/purchase calls */
  coreProductId?: string;
  tenorDays?: number;
  discountRate?: number;
  yieldRate?: number;
  maturityDate?: string;
  offerOpenDate?: string;
  offerCloseDate?: string;
  allotmentDate?: string;
  settlementDate?: string;
  minimumSubscription?: number;
  minimumSubscriptionMultiples?: number;
  currencyId?: string;
}

/** A corporate issuer of commercial paper, with its available series */
export interface IssuerResponse {
  id?: number;
  issuer?: string;
  dealer?: string;
  targetSize?: string;
  offerOpenDate?: string;
  offerCloseDate?: string;
  allotmentDate?: string;
  issueDate?: string;
  useOfProceeds?: string;
  projectDocumentUrl?: string;
  issuerRating?: string;
  collateralSecurityDescription?: string;
  collateralSecurityEvidence?: string;
  series?: SeriesResponse[];
}

export interface CommercialPaperPreviewPayload {
  productId: string;
  amount: number;
}

export interface CommercialPaperPreviewData {
  productId?: string;
  seriesName?: string;
  amount?: number;
  maturityDate?: string;
  tenorDays?: number;
  discountRate?: number;
  yieldRate?: number;
  purchaseCostAmount?: number;
  interestAmountAtMaturity?: number;
  netInterestAmount?: number;
  maturityValue?: number;
  managementFee?: number;
  commission?: number;
  totalAcquisitionCost?: number;
}

export interface CommercialPaperPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CommercialPaperPreviewData;
  metadata: string;
}

export interface CommercialPaperPurchasePayload {
  productId: string;
  amount: number;
}

/** Note: the purchase response mirrors preview's fields but as strings, per backend contract */
export interface CommercialPaperPurchaseData {
  orderNumber?: string;
  operationNumber?: string;
  maturityDate?: string;
  tenorDays?: string;
  discountRate?: string;
  yieldRate?: string;
  purchaseCostAmount?: string;
  netInterestAmount?: string;
  maturityValue?: string;
  totalAcquisitionCost?: string;
}

export interface CommercialPaperPurchaseResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CommercialPaperPurchaseData;
  metadata: string;
}

export interface CommercialPaperActiveItem {
  productId?: string;
  seriesName?: string;
  /** Legacy alias when the API returns productName instead of seriesName */
  productName?: string;
  unitsHeld?: number;
  currentValue?: number;
}

export interface CommercialPaperActiveResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CommercialPaperActiveItem[];
  metadata: string;
}

export interface CommercialPaperSaleItem {
  productId?: string;
  unitsSold?: number;
  saleProceeds?: number;
  saleDate?: string;
}

export interface CommercialPaperSalesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CommercialPaperSaleItem[];
  metadata: string;
}

export function commercialPaperActiveLabel(row: CommercialPaperActiveItem): string {
  return row.seriesName || row.productName || row.productId || "Commercial Paper";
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

/* ── Money Market Fund Preview ── */

export interface MoneyMarketFundPreviewPayload {
  fundId: string;
  amount: number;
}

export interface MoneyMarketFundPreviewData {
  fundId: string;
  amount: number;
  startDate: string;
  processingFee: number;
  riskLevel: string;
  returnsType: string;
  effectiveYield: number;
  grossYield: number;
  minimumInvestment: number;
  investmentDenomination: string;
}

export interface MoneyMarketFundPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MoneyMarketFundPreviewData;
  metadata: string;
}

/* ── Money Market Fund Subscribe (Create) ── */

export interface MoneyMarketFundSubscribePayload {
  fundId: string;
  amount: number;
  reinvest: string;
  reinvestPercentage: string;
}

export interface MoneyMarketFundSubscribeData {
  transactionId: string;
  fundId: string;
  customerId: string;
  amount: number;
  fundAccountNo: string;
  status: string;
}

export interface MoneyMarketFundSubscribeResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MoneyMarketFundSubscribeData;
  metadata: string;
}

export interface MyInvestmentActions {
  canWithdrawActive: boolean;
  canSetupRecurringDebits: boolean;
  canFundActive: boolean;
  penaltyOnEarlyWithdrawal: boolean;
  penaltyOnInterest: boolean;
  fundWithOtherInvestments: boolean;
  showInterestEarning: boolean;
  showInvestmentDetails: boolean;
}

export interface MyInvestmentItem {
  type?: string;
  fundId?: string;
  interestRate?: number;
  investmentAdditionAmount?: number;
  /** Detail endpoint uses investmentAmount; list endpoint uses amount */
  investmentAmount?: number;
  amount?: number;
  isClosedYesNo?: string;
  lastAccruedDate?: string;
  maturityDate?: string;
  maturityMandate?: string;
  placementId: string;
  preLiquidationPenaltyRate?: number;
  /** Detail endpoint uses productDescription; list endpoint uses name */
  productDescription?: string;
  name?: string;
  productId?: string;
  currencyId?: string;
  rolloverSequence?: number;
  status: string;
  tenorDays?: number;
  totalInterestPaidAmount?: number;
  totalTaxPaidAmount?: number;
  actions?: MyInvestmentActions;
}

export interface MyInvestmentsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MyInvestmentItem[];
  metadata: string;
}

/* ── Investment Detail (single placement) ── */

export interface InvestmentDetailData {
  type: string;
  accountType: string;
  accruedInterestAmount: number;
  bookOfAccountId: string;
  currencyDescription: string;
  currencyId: string;
  currentBalanceAmount: number;
  customerId: string;
  customerName: string;
  dateClosed: string;
  daysToMaturity: number;
  debitAccountDescription: string;
  debitAccountId: string;
  effectiveDate: string;
  expectedGrossInterestAmount: number;
  expectedNetInterestAmount: number;
  fundDescription: string;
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

export interface InvestmentDetailResponse {
  timestamp: string;
  status: string;
  message: string;
  data: InvestmentDetailData;
  metadata: string;
}

/* ── Investment Transactions ── */

export interface InvestmentTransaction {
  fundId: string;
  fundDescription: string;
  productId: string;
  productDescription: string;
  currencyId: string;
  currencyDescription: string;
  customerId: string;
  customerName: string;
  fundAccountId: string;
  effectiveDate: string;
  transactionDate: string;
  transactionDescription: string;
  transactionReference: string;
  transactionAmount: number;
  transactionType: string;
}

export interface InvestmentTransactionsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: InvestmentTransaction[];
  metadata: string;
}

/* ── Equity Market Fund Preview ── */

export interface EquityMarketFundPreviewPayload {
  fundId: string;
  units: number;
}

export interface EquityMarketFundPreviewData {
  fundId: string;
  units: number;
  amount: number;
  startDate: string;
  processingFee: number;
  riskLevel: string;
  returnsType: string;
  bid: number;
  offer: number;
  minimumUnits: number;
  investmentDenomination: string;
}

export interface EquityMarketFundPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: EquityMarketFundPreviewData;
  metadata: string;
}

/* ── Equity Market Fund Subscribe ── */

export interface EquityMarketFundSubscribePayload {
  fundId: string;
  units: number;
  reinvest: string;
  reinvestPercentage: string;
}

export interface EquityMarketFundSubscribeData {
  transactionId: string;
  fundId: string;
  customerId: string;
  units: number;
  amount: number;
  fundAccountNo: string;
  status: string;
}

export interface EquityMarketFundSubscribeResponse {
  timestamp: string;
  status: string;
  message: string;
  data: EquityMarketFundSubscribeData;
  metadata: string;
}

/* ── Fixed Income Fund Preview ── */

export interface FixedIncomeFundPreviewPayload {
  fundId: string;
  units: number;
}

export interface FixedIncomeFundPreviewData {
  fundId: string;
  units: number;
  amount: number;
  startDate: string;
  processingFee: number;
  riskLevel: string;
  returnsType: string;
  bid: number;
  offer: number;
  minimumUnits: number;
  investmentDenomination: string;
}

export interface FixedIncomeFundPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedIncomeFundPreviewData;
  metadata: string;
}

/* ── Fixed Income Fund Subscribe ── */

export interface FixedIncomeFundSubscribePayload {
  fundId: string;
  units: number;
  reinvest: string;
  reinvestPercentage: string;
}

export interface FixedIncomeFundSubscribeData {
  transactionId: string;
  fundId: string;
  customerId: string;
  units: number;
  amount: number;
  fundAccountNo: string;
  status: string;
}

export interface FixedIncomeFundSubscribeResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedIncomeFundSubscribeData;
  metadata: string;
}

/* ── Fixed Deposit Top-Up ── */

export interface FixedDepositTopUpPayload {
  depositAccountId: string;
  symplusAccountNo: string;
  topUpAmount: number;
  narration: string;
}

export interface FixedDepositTopUpData {
  reference: string;
}

export interface FixedDepositTopUpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedDepositTopUpData;
  metadata: string;
}

/* ── Fixed Deposit Liquidation (Redemption) ── */

export interface FixedDepositLiquidatePayload {
  placementId: string;
  date: string;
}

export interface FixedDepositLiquidateData {
  reference: string;
}

export interface FixedDepositLiquidateResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedDepositLiquidateData;
  metadata: string;
}

/* ── Fund Earnings History ── */

export interface FundEarningsItem {
  date: string;
  interest: number;
}

export interface FundEarningsData {
  fundId: string;
  fundDescription: string;
  earnings: FundEarningsItem[];
}

export interface FundEarningsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FundEarningsData;
  metadata: string;
}

/* ── Money Market Fund Top-Up ── */

export interface MoneyMarketFundTopUpPayload {
  fundId: string;
  amount: number;
}

export interface MoneyMarketFundTopUpData {
  transactionId: string;
  fundId: string;
  customerId: string;
  amount: number;
  fundAccountNo: string;
  status: string;
}

export interface MoneyMarketFundTopUpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MoneyMarketFundTopUpData;
  metadata: string;
}

/* ── Money Market Fund Redeem ── */

export interface MoneyMarketFundRedeemPayload {
  fundId: string;
  amount: number;
}

export interface MoneyMarketFundRedeemData {
  transactionId: string;
  fundId: string;
  customerId: string;
  amount: number;
  fundAccountNo: string;
  status: string;
}

export interface MoneyMarketFundRedeemResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MoneyMarketFundRedeemData;
  metadata: string;
}

/* ── Fixed Income Fund Top-Up ── */

export interface FixedIncomeFundTopUpPayload {
  fundId: string;
  units: number;
}

export interface FixedIncomeFundTopUpData {
  transactionId: string;
  fundId: string;
  customerId: string;
  units: number;
  amount: number;
  fundAccountNo: string;
  status: string;
}

export interface FixedIncomeFundTopUpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FixedIncomeFundTopUpData;
  metadata: string;
}

/* ── Discounted Instruments (MTLIP / Direct Bid) ── */

/** A single T-Bill product returned by GET /mtlip/products or /direct-bid/products */
export interface DiscountedProduct {
  currencyId: string;
  currencyDescription: string;
  instrumentId: string;
  instrumentDescription: string;
  productId: string;
  productDescription: string;
  maturityDate: string;
}

export interface DiscountedProductsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: DiscountedProduct[];
}

/** Preview payload for POST /mtlip/preview or /direct-bid/preview */
export interface DiscountedPreviewPayload {
  instrumentId: string;
  faceValueAmount: number;
  effectiveDate: string;
}

export interface DiscountedPreviewData {
  [key: string]: string | number;
}

export interface DiscountedPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: DiscountedPreviewData;
}

/** Purchase payload for POST /mtlip/purchase or /direct-bid/purchase */
export interface DiscountedPurchasePayload {
  instrumentId: string;
  effectiveDate: string;
  facevalueAmount: number;
  creditAccountId: string;
}

export interface DiscountedPurchaseData {
  success: boolean;
  message: string;
  [key: string]: string | number | boolean;
}

export interface DiscountedPurchaseResponse {
  timestamp: string;
  status: string;
  message: string;
  data: DiscountedPurchaseData;
}

/* ── Personal Savings ── */

export interface PersonalSavingsPayload {
  savingsName: string;
  targetAmount: number;
  frequency: string;
  isInterestSavings: boolean;
  startDate?: string;
  maturityDate: string;
  allowAccess: boolean;
  symplusAccountNo: string;
}

export type PersonalSavingsPreviewPayload = PersonalSavingsPayload;
export type PersonalSavingsCreatePayload = PersonalSavingsPayload;

export interface PersonalSavingsPreviewData {
  savingsType: string;
  savingsName: string;
  targetAmount: number;
  frequency: string;
  isInterestSavings: boolean;
  startDate: string;
  maturityDate: string;
  durationDays: number;
  interestRate: number;
  estimatedInterest: number;
  totalExpectedAmount: number;
  periodicAmount: number;
  fundActivePlan: boolean;
}

export interface PersonalSavingsPreviewResponse {
  timestamp: string;
  status: string;
  message: string;
  data: PersonalSavingsPreviewData;
  metadata: string;
}

export interface PersonalSavingsCreateData {
  uuid: string;
  savingsType: string;
  savingsName: string;
  targetAmount: number;
  frequency: string;
  startDate: string;
  maturityDate: string;
  status: string;
  message: string;
}

export interface PersonalSavingsCreateResponse {
  timestamp: string;
  status: string;
  message: string;
  data: PersonalSavingsCreateData;
  metadata: string;
}

export interface CustomerSavingsData {
  id: number;
  uuid: string;
  savingsType: string;
  savingsName: string;
  frequency: string;
  targetAmount: number;
  currentAmount: number;
  interestRate: number;
  startDate: string;
  maturityDate: string;
  isInterestSavings: boolean;
  allowAccess: boolean;
  savingsStatus: string;
}

export interface CustomerSavingsListResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CustomerSavingsData[];
  metadata: string;
}

export interface CustomerSavingsDetailResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CustomerSavingsData;
  metadata: string;
}

export interface SavingsTopUpPayload {
  amount: number;
  symplusAccountNo: string;
}

export interface SavingsTopUpData {
  savingsId: number;
  amount: number;
  currentAmount: number;
  targetAmount: number;
  reference: string;
  status: string;
  message: string;
}

export interface SavingsTopUpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: SavingsTopUpData;
  metadata: string;
}

/* ── Savings Withdrawal ── */

export interface SavingsWithdrawPayload {
  amount: number;
}

export interface SavingsWithdrawData {
  uuid: string;
  amount: number;
  currentAmount: number;
  targetAmount: number;
  reference: string;
  status: string;
  message: string;
}

export interface SavingsWithdrawResponse {
  timestamp: string;
  status: string;
  message: string;
  data: SavingsWithdrawData;
  metadata: string;
}

/* ── Savings Transactions ── */

export interface SavingsTransactionItem {
  id: number;
  amount: number;
  transactionType: string;
  description: string;
  reference: string;
}

export interface SavingsTransactionsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: SavingsTransactionItem[];
  metadata: string;
}

/* ── Savings Summary ── */

export interface SavingsSummaryData {
  totalSavings: number;
  personalTargetSavings: number;
  fixedLockSavings: number;
  fixedFlexibleSavings: number;
}

export interface SavingsSummaryResponse {
  timestamp: string;
  status: string;
  message: string;
  data: SavingsSummaryData;
  metadata: string;
}

export interface FundTransaction {
  fundId: string;
  fundDescription: string;
  fundCurrency: string;
  customerId: string;
  customerName: string;
  fundAccountId: string;
  accountDescription: string;
  transactionType: string;
  transactionReference: string;
  transactionDescription: string;
  balanceDate: string;
  effectiveDate: string;
  transactionQuantity: number;
  creditQuantity: number;
  debitQuantity: number;
  transactionPrice: number;
  transactionAmount: number;
  isTransferYesNo: string;
  registrarAccountId: string;
}

export interface FundTransactionsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: FundTransaction[];
  metadata: string;
}

export interface TodaysRateItem {
  fundId: string;
  name: string;
  productId: string;
  riskLevel: string;
  effectiveYield: number;
  grossYield: number;
  bid: number;
  offer: number;
  minimumUnits: number;
  minimumInvestment: number;
  returnsType: string;
  investmentDenomination: string;
  isSubscribed: boolean;
}

export interface TodaysRatesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: TodaysRateItem[];
  metadata: string;
}
