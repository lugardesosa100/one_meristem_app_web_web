import { axiosInstance } from "../axios";
import type {
  InvestmentPlansResponse,
  InvestmentPlanDetailsResponse,
  FixedDepositPreviewPayload,
  FixedDepositPreviewResponse,
  FixedDepositCreatePayload,
  FixedDepositCreateResponse,
  FixedDepositLiquidatePayload,
  FixedDepositLiquidateResponse,
  FixedDepositTopUpPayload,
  FixedDepositTopUpResponse,
  EthicalEarningsPreviewPayload,
  EthicalEarningsPreviewResponse,
  EthicalEarningsCreatePayload,
  EthicalEarningsCreateResponse,
  MoneyMarketFundPreviewPayload,
  MoneyMarketFundPreviewResponse,
  MoneyMarketFundSubscribePayload,
  MoneyMarketFundSubscribeResponse,
  EquityMarketFundPreviewPayload,
  EquityMarketFundPreviewResponse,
  EquityMarketFundSubscribePayload,
  EquityMarketFundSubscribeResponse,
  FixedIncomeFundPreviewPayload,
  FixedIncomeFundPreviewResponse,
  FixedIncomeFundSubscribePayload,
  FixedIncomeFundSubscribeResponse,
  MyInvestmentsResponse,
  InvestmentDetailResponse,
  InvestmentTransactionsResponse,
  PortfolioSummaryResponse,
  PortfolioRecentActivityResponse,
  MoneyMarketFundTopUpPayload,
  MoneyMarketFundTopUpResponse,
  MoneyMarketFundRedeemPayload,
  MoneyMarketFundRedeemResponse,
  FixedIncomeFundTopUpPayload,
  FixedIncomeFundTopUpResponse,
  FundEarningsResponse,
  PersonalSavingsPreviewPayload,
  PersonalSavingsPreviewResponse,
  PersonalSavingsCreatePayload,
  PersonalSavingsCreateResponse,
  CustomerSavingsListResponse,
  CustomerSavingsDetailResponse,
  SavingsTransactionsResponse,
  SavingsTopUpPayload,
  SavingsTopUpResponse,
  SavingsWithdrawPayload,
  SavingsWithdrawResponse,
  SavingsSummaryResponse,
} from "../types/wealth";

const WEALTH_BASE_URL = process.env.NEXT_PUBLIC_WEALTH_API_BASE_URL;

export const wealthApi = {
  async getPortfolioSummary(): Promise<PortfolioSummaryResponse> {
    const response = await axiosInstance.get<PortfolioSummaryResponse>(
      "portfolio/summary",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getRecentPortfolioActivity(): Promise<PortfolioRecentActivityResponse> {
    const response = await axiosInstance.get<PortfolioRecentActivityResponse>(
      "portfolio/activity/recent",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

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

  async liquidateFixedDeposit(
    payload: FixedDepositLiquidatePayload,
  ): Promise<FixedDepositLiquidateResponse> {
    const response = await axiosInstance.post<FixedDepositLiquidateResponse>(
      "fixed-deposits/liquidate",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async topUpFixedDeposit(
    payload: FixedDepositTopUpPayload,
  ): Promise<FixedDepositTopUpResponse> {
    const response = await axiosInstance.post<FixedDepositTopUpResponse>(
      "fixed-deposits/topup",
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

  async previewMoneyMarketFund(
    payload: MoneyMarketFundPreviewPayload,
  ): Promise<MoneyMarketFundPreviewResponse> {
    const response = await axiosInstance.post<MoneyMarketFundPreviewResponse>(
      "money-market-fund/preview",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async subscribeMoneyMarketFund(
    payload: MoneyMarketFundSubscribePayload,
  ): Promise<MoneyMarketFundSubscribeResponse> {
    const response = await axiosInstance.post<MoneyMarketFundSubscribeResponse>(
      "money-market-fund/subscribe",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async previewEquityMarketFund(
    payload: EquityMarketFundPreviewPayload,
  ): Promise<EquityMarketFundPreviewResponse> {
    const response = await axiosInstance.post<EquityMarketFundPreviewResponse>(
      "equity-market-fund/preview",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async subscribeEquityMarketFund(
    payload: EquityMarketFundSubscribePayload,
  ): Promise<EquityMarketFundSubscribeResponse> {
    const response = await axiosInstance.post<EquityMarketFundSubscribeResponse>(
      "equity-market-fund/subscribe",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async previewFixedIncomeFund(
    payload: FixedIncomeFundPreviewPayload,
  ): Promise<FixedIncomeFundPreviewResponse> {
    const response = await axiosInstance.post<FixedIncomeFundPreviewResponse>(
      "fixed-income-fund/preview",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async subscribeFixedIncomeFund(
    payload: FixedIncomeFundSubscribePayload,
  ): Promise<FixedIncomeFundSubscribeResponse> {
    const response = await axiosInstance.post<FixedIncomeFundSubscribeResponse>(
      "fixed-income-fund/subscribe",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async topUpMoneyMarketFund(
    payload: MoneyMarketFundTopUpPayload,
  ): Promise<MoneyMarketFundTopUpResponse> {
    const response = await axiosInstance.post<MoneyMarketFundTopUpResponse>(
      "money-market-fund/topup",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async redeemMoneyMarketFund(
    payload: MoneyMarketFundRedeemPayload,
  ): Promise<MoneyMarketFundRedeemResponse> {
    const response = await axiosInstance.post<MoneyMarketFundRedeemResponse>(
      "money-market-fund/redeem",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async topUpFixedIncomeFund(
    payload: FixedIncomeFundTopUpPayload,
  ): Promise<FixedIncomeFundTopUpResponse> {
    const response = await axiosInstance.post<FixedIncomeFundTopUpResponse>(
      "fixed-income-fund/topup",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getFundEarnings(placementId: string): Promise<FundEarningsResponse> {
    const response = await axiosInstance.get<FundEarningsResponse>(
      `investments/fund-earnings/${encodeURIComponent(placementId)}`,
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

  async getInvestmentDetail(placementId: string): Promise<InvestmentDetailResponse> {
    const response = await axiosInstance.get<InvestmentDetailResponse>(
      `investments/${encodeURIComponent(placementId)}`,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  /**
   * Fetch transactions for an investment.
   * The endpoint varies by product type:
   *  - fixed-deposits → GET /fixed-deposits/transactions?placementId=...
   *  - (future) mutual-funds, ethical-earnings, etc.
   */
  async getInvestmentTransactions(
    placementId: string,
    productType: string,
  ): Promise<InvestmentTransactionsResponse> {
    const endpoint = resolveTransactionEndpoint(productType);
    const response = await axiosInstance.get<InvestmentTransactionsResponse>(
      endpoint,
      { baseURL: WEALTH_BASE_URL, params: { placementId } },
    );
    return response.data;
  },

  /* ── Personal Savings ── */

  async previewPersonalSavings(
    payload: PersonalSavingsPreviewPayload,
  ): Promise<PersonalSavingsPreviewResponse> {
    const response = await axiosInstance.post<PersonalSavingsPreviewResponse>(
      "personal-savings/preview",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async createPersonalSavings(
    payload: PersonalSavingsCreatePayload,
  ): Promise<PersonalSavingsCreateResponse> {
    const response = await axiosInstance.post<PersonalSavingsCreateResponse>(
      "personal-savings/create",
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getPersonalSavings(): Promise<CustomerSavingsListResponse> {
    const response = await axiosInstance.get<CustomerSavingsListResponse>(
      "personal-savings",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getSavingsById(uuid: string): Promise<CustomerSavingsDetailResponse> {
    const response = await axiosInstance.get<CustomerSavingsDetailResponse>(
      `personal-savings/${encodeURIComponent(uuid)}`,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getSavingsTransactions(uuid: string): Promise<SavingsTransactionsResponse> {
    const response = await axiosInstance.get<SavingsTransactionsResponse>(
      `personal-savings/${encodeURIComponent(uuid)}/transactions`,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async topUpSavings(
    uuid: string,
    payload: SavingsTopUpPayload,
  ): Promise<SavingsTopUpResponse> {
    const response = await axiosInstance.post<SavingsTopUpResponse>(
      `personal-savings/${encodeURIComponent(uuid)}/topup`,
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async withdrawSavings(
    uuid: string,
    payload: SavingsWithdrawPayload,
  ): Promise<SavingsWithdrawResponse> {
    const response = await axiosInstance.post<SavingsWithdrawResponse>(
      `personal-savings/${encodeURIComponent(uuid)}/withdraw`,
      payload,
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getAllSavingsTransactions(): Promise<SavingsTransactionsResponse> {
    const response = await axiosInstance.get<SavingsTransactionsResponse>(
      "personal-savings/transactions",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },

  async getSavingsSummary(): Promise<SavingsSummaryResponse> {
    const response = await axiosInstance.get<SavingsSummaryResponse>(
      "personal-savings/summary",
      { baseURL: WEALTH_BASE_URL },
    );
    return response.data;
  },
};

/**
 * Maps a product type string to the correct transactions endpoint.
 * Add new product types here as their APIs become available.
 */
function resolveTransactionEndpoint(productType: string): string {
  const t = productType.toLowerCase();
  if (t.includes("ethical")) return "ethical-earnings/transactions";
  // Default to fixed-deposits for all other types until more endpoints exist
  return "fixed-deposits/transactions";
}
