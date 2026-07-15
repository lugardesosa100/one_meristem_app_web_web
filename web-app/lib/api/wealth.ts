import { axiosInstance } from "../axios";
import { useAuthStore } from "@/store";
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
  PortfolioPositionResponse,
  PortfolioPositionByModuleResponse,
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
  TodaysRatesResponse,
  FundTransactionsResponse,
  CommercialPaperPreviewPayload,
  CommercialPaperPreviewResponse,
  CommercialPaperPurchasePayload,
  CommercialPaperPurchaseResponse,
  CommercialPaperActiveResponse,
  CommercialPaperSalesResponse,
} from "../types/wealth";

const WEALTH_BASE_URL = process.env.NEXT_PUBLIC_WEALTH_API_BASE_URL;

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

export const wealthApi = {
  async getPortfolioPosition(options?: CustomerHeaderOptions): Promise<PortfolioPositionResponse> {
    const response = await axiosInstance.get<PortfolioPositionResponse>(
      "portfolio/position",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getPortfolioPositionByModule(options?: CustomerHeaderOptions): Promise<PortfolioPositionByModuleResponse> {
    const response = await axiosInstance.get<PortfolioPositionByModuleResponse>(
      "portfolio/position-by-module",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getTodaysRates(options?: CustomerHeaderOptions): Promise<TodaysRatesResponse> {
    const response = await axiosInstance.get<TodaysRatesResponse>(
      "investments/fund/rates",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getRecentPortfolioActivity(options?: CustomerHeaderOptions): Promise<PortfolioRecentActivityResponse> {
    const response = await axiosInstance.get<PortfolioRecentActivityResponse>(
      "portfolio/activity/recent",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getInvestmentPlans(options?: CustomerHeaderOptions): Promise<InvestmentPlansResponse> {
    const response = await axiosInstance.get<InvestmentPlansResponse>(
      "investment-plans",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getPlanDetails(uuid: string, options?: CustomerHeaderOptions): Promise<InvestmentPlanDetailsResponse> {
    const response = await axiosInstance.get<InvestmentPlanDetailsResponse>(
      "investment-plans/details",
      { baseURL: WEALTH_BASE_URL, params: { uuid }, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  /* ── Commercial Paper ── */

  async previewCommercialPaper(
    payload: CommercialPaperPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<CommercialPaperPreviewResponse> {
    const response = await axiosInstance.post<CommercialPaperPreviewResponse>(
      "commercial-paper/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async purchaseCommercialPaper(
    payload: CommercialPaperPurchasePayload,
    options?: CustomerHeaderOptions,
  ): Promise<CommercialPaperPurchaseResponse> {
    const response = await axiosInstance.post<CommercialPaperPurchaseResponse>(
      "commercial-paper/purchase",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getCommercialPaperActive(options?: CustomerHeaderOptions): Promise<CommercialPaperActiveResponse> {
    const response = await axiosInstance.get<CommercialPaperActiveResponse>(
      "commercial-paper/active",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getCommercialPaperSales(options?: CustomerHeaderOptions): Promise<CommercialPaperSalesResponse> {
    const response = await axiosInstance.get<CommercialPaperSalesResponse>(
      "commercial-paper/sales",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async previewFixedDeposit(
    payload: FixedDepositPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedDepositPreviewResponse> {
    const response = await axiosInstance.post<FixedDepositPreviewResponse>(
      "fixed-deposits/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async createFixedDeposit(
    payload: FixedDepositCreatePayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedDepositCreateResponse> {
    const response = await axiosInstance.post<FixedDepositCreateResponse>(
      "fixed-deposits/create",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async liquidateFixedDeposit(
    payload: FixedDepositLiquidatePayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedDepositLiquidateResponse> {
    const response = await axiosInstance.post<FixedDepositLiquidateResponse>(
      "fixed-deposits/liquidate",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async topUpFixedDeposit(
    payload: FixedDepositTopUpPayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedDepositTopUpResponse> {
    const response = await axiosInstance.post<FixedDepositTopUpResponse>(
      "fixed-deposits/topup",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async previewEthicalEarnings(
    payload: EthicalEarningsPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<EthicalEarningsPreviewResponse> {
    const response = await axiosInstance.post<EthicalEarningsPreviewResponse>(
      "ethical-earnings/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async createEthicalEarnings(
    payload: EthicalEarningsCreatePayload,
    options?: CustomerHeaderOptions,
  ): Promise<EthicalEarningsCreateResponse> {
    const response = await axiosInstance.post<EthicalEarningsCreateResponse>(
      "ethical-earnings/create",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async previewMoneyMarketFund(
    payload: MoneyMarketFundPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<MoneyMarketFundPreviewResponse> {
    const response = await axiosInstance.post<MoneyMarketFundPreviewResponse>(
      "money-market-fund/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async subscribeMoneyMarketFund(
    payload: MoneyMarketFundSubscribePayload,
    options?: CustomerHeaderOptions,
  ): Promise<MoneyMarketFundSubscribeResponse> {
    const response = await axiosInstance.post<MoneyMarketFundSubscribeResponse>(
      "money-market-fund/subscribe",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async previewEquityMarketFund(
    payload: EquityMarketFundPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<EquityMarketFundPreviewResponse> {
    const response = await axiosInstance.post<EquityMarketFundPreviewResponse>(
      "equity-market-fund/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async subscribeEquityMarketFund(
    payload: EquityMarketFundSubscribePayload,
    options?: CustomerHeaderOptions,
  ): Promise<EquityMarketFundSubscribeResponse> {
    const response = await axiosInstance.post<EquityMarketFundSubscribeResponse>(
      "equity-market-fund/subscribe",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async previewFixedIncomeFund(
    payload: FixedIncomeFundPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedIncomeFundPreviewResponse> {
    const response = await axiosInstance.post<FixedIncomeFundPreviewResponse>(
      "fixed-income-fund/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async subscribeFixedIncomeFund(
    payload: FixedIncomeFundSubscribePayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedIncomeFundSubscribeResponse> {
    const response = await axiosInstance.post<FixedIncomeFundSubscribeResponse>(
      "fixed-income-fund/subscribe",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async topUpMoneyMarketFund(
    payload: MoneyMarketFundTopUpPayload,
    options?: CustomerHeaderOptions,
  ): Promise<MoneyMarketFundTopUpResponse> {
    const response = await axiosInstance.post<MoneyMarketFundTopUpResponse>(
      "money-market-fund/topup",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async redeemMoneyMarketFund(
    payload: MoneyMarketFundRedeemPayload,
    options?: CustomerHeaderOptions,
  ): Promise<MoneyMarketFundRedeemResponse> {
    const response = await axiosInstance.post<MoneyMarketFundRedeemResponse>(
      "money-market-fund/redeem",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async topUpFixedIncomeFund(
    payload: FixedIncomeFundTopUpPayload,
    options?: CustomerHeaderOptions,
  ): Promise<FixedIncomeFundTopUpResponse> {
    const response = await axiosInstance.post<FixedIncomeFundTopUpResponse>(
      "fixed-income-fund/topup",
      payload,
      {
        baseURL: WEALTH_BASE_URL,
        headers: resolveCustomerHeaders(options),
      },
    );
    return response.data;
  },

  async getFundTransactions(fundAccountId: string, options?: CustomerHeaderOptions): Promise<FundTransactionsResponse> {
    const response = await axiosInstance.get<FundTransactionsResponse>(
      `investments/fund-transactions/${encodeURIComponent(fundAccountId)}`,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getFundEarnings(placementId: string, options?: CustomerHeaderOptions): Promise<FundEarningsResponse> {
    const response = await axiosInstance.get<FundEarningsResponse>(
      `investments/fund-earnings/${encodeURIComponent(placementId)}`,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getFundStatement(
    fundAccountId: string,
    startDate: string,
    endDate: string,
    options?: CustomerHeaderOptions,
  ): Promise<Blob> {
    const response = await axiosInstance.get<Blob>(
      `investments/fund-statement/${encodeURIComponent(fundAccountId)}`,
      {
        baseURL: WEALTH_BASE_URL,
        params: { startDate, endDate },
        headers: resolveCustomerHeaders(options),
        responseType: "blob",
      },
    );
    return response.data;
  },

  async getMyInvestments(options?: CustomerHeaderOptions): Promise<MyInvestmentsResponse> {
    const response = await axiosInstance.get<MyInvestmentsResponse>(
      "investments",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getInvestmentsForCustomer(customerId: string): Promise<MyInvestmentsResponse> {
    const response = await axiosInstance.get<MyInvestmentsResponse>(
      "investments",
      {
        baseURL: WEALTH_BASE_URL,
        headers: { "X-MERISTEM-CUSTOMER-ID": customerId },
      },
    );
    return response.data;
  },

  async getInvestmentDetail(placementId: string, options?: CustomerHeaderOptions): Promise<InvestmentDetailResponse> {
    const response = await axiosInstance.get<InvestmentDetailResponse>(
      `investments/${encodeURIComponent(placementId)}`,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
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
    options?: CustomerHeaderOptions,
  ): Promise<InvestmentTransactionsResponse> {
    const endpoint = resolveTransactionEndpoint(productType);
    const response = await axiosInstance.get<InvestmentTransactionsResponse>(
      endpoint,
      { baseURL: WEALTH_BASE_URL, params: { placementId }, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  /* ── Personal Savings ── */

  async previewPersonalSavings(
    payload: PersonalSavingsPreviewPayload,
    options?: CustomerHeaderOptions,
  ): Promise<PersonalSavingsPreviewResponse> {
    const response = await axiosInstance.post<PersonalSavingsPreviewResponse>(
      "personal-savings/preview",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async createPersonalSavings(
    payload: PersonalSavingsCreatePayload,
    options?: CustomerHeaderOptions,
  ): Promise<PersonalSavingsCreateResponse> {
    const response = await axiosInstance.post<PersonalSavingsCreateResponse>(
      "personal-savings/create",
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getPersonalSavings(options?: CustomerHeaderOptions): Promise<CustomerSavingsListResponse> {
    const response = await axiosInstance.get<CustomerSavingsListResponse>(
      "personal-savings",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getSavingsById(uuid: string, options?: CustomerHeaderOptions): Promise<CustomerSavingsDetailResponse> {
    const response = await axiosInstance.get<CustomerSavingsDetailResponse>(
      `personal-savings/${encodeURIComponent(uuid)}`,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getSavingsTransactions(uuid: string, options?: CustomerHeaderOptions): Promise<SavingsTransactionsResponse> {
    const response = await axiosInstance.get<SavingsTransactionsResponse>(
      `personal-savings/${encodeURIComponent(uuid)}/transactions`,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async topUpSavings(
    uuid: string,
    payload: SavingsTopUpPayload,
    options?: CustomerHeaderOptions,
  ): Promise<SavingsTopUpResponse> {
    const response = await axiosInstance.post<SavingsTopUpResponse>(
      `personal-savings/${encodeURIComponent(uuid)}/topup`,
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async withdrawSavings(
    uuid: string,
    payload: SavingsWithdrawPayload,
    options?: CustomerHeaderOptions,
  ): Promise<SavingsWithdrawResponse> {
    const response = await axiosInstance.post<SavingsWithdrawResponse>(
      `personal-savings/${encodeURIComponent(uuid)}/withdraw`,
      payload,
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getAllSavingsTransactions(options?: CustomerHeaderOptions): Promise<SavingsTransactionsResponse> {
    const response = await axiosInstance.get<SavingsTransactionsResponse>(
      "personal-savings/transactions",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
    );
    return response.data;
  },

  async getSavingsSummary(options?: CustomerHeaderOptions): Promise<SavingsSummaryResponse> {
    const response = await axiosInstance.get<SavingsSummaryResponse>(
      "personal-savings/summary",
      { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders(options) },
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
