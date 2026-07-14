import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { wealthApi } from "@/lib/api/wealth";
import { getDiscountedApi, type DiscountedPrefix } from "@/lib/api/discounted-instrument";
import { riskAppetiteApi, type RiskAppetiteResponse } from "@/lib/api/risk-appetite";
import { useWealthStore } from "@/store";
import { useAuthStore } from "@/store";
import type {
  InvestmentPlansResponse,
  InvestmentPlanDetailsResponse,
  CommercialPaperPreviewPayload,
  CommercialPaperPreviewResponse,
  CommercialPaperPurchasePayload,
  CommercialPaperPurchaseResponse,
  CommercialPaperActiveResponse,
  CommercialPaperSalesResponse,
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
  DiscountedProductsResponse,
  DiscountedPreviewPayload,
  DiscountedPreviewResponse,
  DiscountedPurchasePayload,
  DiscountedPurchaseResponse,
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
} from "@/lib/types/wealth";
import type { ApiError } from "@/lib/axios";

interface SubscribeMutationVariables<TPayload> {
  payload: TPayload;
  customerId?: string;
}

interface CustomerScopedPayloadVariables<TPayload> {
  payload: TPayload;
  customerId?: string;
}

export const INVESTMENT_PLANS_KEY = ["wealth", "investment-plans"] as const;
export const PLAN_DETAILS_KEY = ["wealth", "plan-details"] as const;
export const MY_INVESTMENTS_KEY = ["wealth", "my-investments"] as const;
export const PORTFOLIO_POSITION_KEY = ["wealth", "portfolio-position"] as const;
export const PORTFOLIO_RECENT_ACTIVITY_KEY = ["wealth", "portfolio-recent-activity"] as const;
export const TODAYS_RATES_KEY = ["wealth", "todays-rates"] as const;

export const usePortfolioPosition = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<PortfolioPositionResponse, ApiError>({
    queryKey: PORTFOLIO_POSITION_KEY,
    queryFn: () => wealthApi.getPortfolioPosition(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const PORTFOLIO_POSITION_BY_MODULE_KEY = ["wealth", "portfolio-position-by-module"] as const;

export const usePortfolioPositionByModule = (enabled: boolean = true) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<PortfolioPositionByModuleResponse, ApiError>({
    queryKey: PORTFOLIO_POSITION_BY_MODULE_KEY,
    queryFn: () => wealthApi.getPortfolioPositionByModule(),
    enabled: isAuthenticated && enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useTodaysRates = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<TodaysRatesResponse, ApiError>({
    queryKey: TODAYS_RATES_KEY,
    queryFn: () => wealthApi.getTodaysRates(),
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 2,
  });
};

export const useRecentPortfolioActivity = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<PortfolioRecentActivityResponse, ApiError>({
    queryKey: PORTFOLIO_RECENT_ACTIVITY_KEY,
    queryFn: () => wealthApi.getRecentPortfolioActivity(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useInvestmentPlans = (customerId?: string | null) => {
  const { isAuthenticated } = useAuthStore();
  const { setInvestmentProducts } = useWealthStore();

  const query = useQuery<InvestmentPlansResponse, ApiError>({
    queryKey: [...INVESTMENT_PLANS_KEY, customerId],
    queryFn: () =>
      wealthApi.getInvestmentPlans(customerId ? { customerId } : undefined),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    if (query.data?.data) {
      setInvestmentProducts(query.data.data);
    }
  }, [query.data, setInvestmentProducts]);

  return query;
};

export const usePlanDetails = (uuid: string | null, customerId?: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<InvestmentPlanDetailsResponse, ApiError>({
    queryKey: [...PLAN_DETAILS_KEY, uuid, customerId],
    queryFn: () => wealthApi.getPlanDetails(uuid!, customerId ? { customerId } : undefined),
    enabled: isAuthenticated && !!uuid,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const COMMERCIAL_PAPER_ACTIVE_KEY = ["wealth", "commercial-paper", "active"] as const;
export const COMMERCIAL_PAPER_SALES_KEY = ["wealth", "commercial-paper", "sales"] as const;

export const useCommercialPaperActive = (customerId?: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<CommercialPaperActiveResponse, ApiError>({
    queryKey: [...COMMERCIAL_PAPER_ACTIVE_KEY, customerId],
    queryFn: () => wealthApi.getCommercialPaperActive(customerId ? { customerId } : undefined),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useCommercialPaperSales = (customerId?: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<CommercialPaperSalesResponse, ApiError>({
    queryKey: [...COMMERCIAL_PAPER_SALES_KEY, customerId],
    queryFn: () => wealthApi.getCommercialPaperSales(customerId ? { customerId } : undefined),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useCommercialPaperPreview = () => {
  return useMutation<CommercialPaperPreviewResponse, ApiError, CommercialPaperPreviewPayload>({
    mutationFn: (payload) => wealthApi.previewCommercialPaper(payload),
  });
};

export const useCommercialPaperPurchase = () => {
  return useMutation<CommercialPaperPurchaseResponse, ApiError, CommercialPaperPurchasePayload>({
    mutationFn: (payload) => wealthApi.purchaseCommercialPaper(payload),
  });
};

export const useFixedDepositPreview = () => {
  return useMutation<
    FixedDepositPreviewResponse,
    ApiError,
    FixedDepositPreviewPayload
  >({
    mutationFn: (payload) => wealthApi.previewFixedDeposit(payload),
  });
};

export const useFixedDepositCreate = () => {
  return useMutation<
    FixedDepositCreateResponse,
    ApiError,
    FixedDepositCreatePayload
  >({
    mutationFn: (payload) => wealthApi.createFixedDeposit(payload),
  });
};

export const useFixedDepositLiquidate = () => {
  return useMutation<
    FixedDepositLiquidateResponse,
    ApiError,
    FixedDepositLiquidatePayload
  >({
    mutationFn: (payload) => wealthApi.liquidateFixedDeposit(payload),
  });
};

export const useFixedDepositTopUp = () => {
  return useMutation<
    FixedDepositTopUpResponse,
    ApiError,
    FixedDepositTopUpPayload
  >({
    mutationFn: (payload) => wealthApi.topUpFixedDeposit(payload),
  });
};

export const useEthicalEarningsPreview = () => {
  return useMutation<
    EthicalEarningsPreviewResponse,
    ApiError,
    EthicalEarningsPreviewPayload
  >({
    mutationFn: (payload) => wealthApi.previewEthicalEarnings(payload),
  });
};

export const useEthicalEarningsCreate = () => {
  return useMutation<
    EthicalEarningsCreateResponse,
    ApiError,
    EthicalEarningsCreatePayload
  >({
    mutationFn: (payload) => wealthApi.createEthicalEarnings(payload),
  });
};

export const useMoneyMarketFundPreview = () => {
  return useMutation<
    MoneyMarketFundPreviewResponse,
    ApiError,
    MoneyMarketFundPreviewPayload
  >({
    mutationFn: (payload) => wealthApi.previewMoneyMarketFund(payload),
  });
};

export const useMoneyMarketFundSubscribe = () => {
  return useMutation<
    MoneyMarketFundSubscribeResponse,
    ApiError,
    SubscribeMutationVariables<MoneyMarketFundSubscribePayload>
  >({
    mutationFn: ({ payload, customerId }) =>
      wealthApi.subscribeMoneyMarketFund(payload, { customerId }),
  });
};

export const useEquityMarketFundPreview = () => {
  return useMutation<
    EquityMarketFundPreviewResponse,
    ApiError,
    EquityMarketFundPreviewPayload
  >({
    mutationFn: (payload) => wealthApi.previewEquityMarketFund(payload),
  });
};

export const useEquityMarketFundSubscribe = () => {
  return useMutation<
    EquityMarketFundSubscribeResponse,
    ApiError,
    SubscribeMutationVariables<EquityMarketFundSubscribePayload>
  >({
    mutationFn: ({ payload, customerId }) =>
      wealthApi.subscribeEquityMarketFund(payload, { customerId }),
  });
};

export const useFixedIncomeFundPreview = () => {
  return useMutation<
    FixedIncomeFundPreviewResponse,
    ApiError,
    FixedIncomeFundPreviewPayload
  >({
    mutationFn: (payload) => wealthApi.previewFixedIncomeFund(payload),
  });
};

export const useFixedIncomeFundSubscribe = () => {
  return useMutation<
    FixedIncomeFundSubscribeResponse,
    ApiError,
    SubscribeMutationVariables<FixedIncomeFundSubscribePayload>
  >({
    mutationFn: ({ payload, customerId }) =>
      wealthApi.subscribeFixedIncomeFund(payload, { customerId }),
  });
};

export const useMoneyMarketFundTopUp = () => {
  return useMutation<
    MoneyMarketFundTopUpResponse,
    ApiError,
    MoneyMarketFundTopUpPayload
  >({
    mutationFn: (payload) => wealthApi.topUpMoneyMarketFund(payload),
  });
};

export const useMoneyMarketFundRedeem = () => {
  return useMutation<
    MoneyMarketFundRedeemResponse,
    ApiError,
    MoneyMarketFundRedeemPayload
  >({
    mutationFn: (payload) => wealthApi.redeemMoneyMarketFund(payload),
  });
};

export const useFixedIncomeFundTopUp = () => {
  return useMutation<
    FixedIncomeFundTopUpResponse,
    ApiError,
    FixedIncomeFundTopUpPayload
  >({
    mutationFn: (payload) => wealthApi.topUpFixedIncomeFund(payload),
  });
};

export const FUND_EARNINGS_KEY = ["wealth", "fund-earnings"] as const;

export const useFundEarnings = (
  placementId: string | null,
  customerId?: string | null,
) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<FundEarningsResponse, ApiError>({
    queryKey: [...FUND_EARNINGS_KEY, placementId, customerId],
    queryFn: () =>
      wealthApi.getFundEarnings(
        placementId!,
        customerId ? { customerId } : undefined,
      ),
    enabled: isAuthenticated && !!placementId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useMyInvestments = (customerId?: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<MyInvestmentsResponse, ApiError>({
    queryKey: [...MY_INVESTMENTS_KEY, customerId],
    queryFn: () => wealthApi.getMyInvestments(customerId ? { customerId } : undefined),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useDependentInvestments = (customerId: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<MyInvestmentsResponse, ApiError>({
    queryKey: [...MY_INVESTMENTS_KEY, "dependent", customerId],
    queryFn: () => wealthApi.getInvestmentsForCustomer(customerId!),
    enabled: isAuthenticated && !!customerId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const INVESTMENT_DETAIL_KEY = ["wealth", "investment-detail"] as const;

export const useInvestmentDetail = (placementId: string | null, customerId?: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<InvestmentDetailResponse, ApiError>({
    queryKey: [...INVESTMENT_DETAIL_KEY, placementId, customerId],
    queryFn: () => wealthApi.getInvestmentDetail(placementId!, customerId ? { customerId } : undefined),
    enabled: isAuthenticated && !!placementId,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const INVESTMENT_TRANSACTIONS_KEY = ["wealth", "investment-transactions"] as const;

export const useInvestmentTransactions = (
  placementId: string | null,
  productType: string | null,
  customerId?: string | null,
) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<InvestmentTransactionsResponse, ApiError>({
    queryKey: [...INVESTMENT_TRANSACTIONS_KEY, placementId, productType, customerId],
    queryFn: () =>
      wealthApi.getInvestmentTransactions(placementId!, productType!, customerId ? { customerId } : undefined),
    enabled: isAuthenticated && !!placementId && !!productType,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const FUND_TRANSACTIONS_KEY = ["wealth", "fund-transactions"] as const;

export const useFundTransactions = (
  fundAccountId: string | null,
  customerId?: string | null,
) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<FundTransactionsResponse, ApiError>({
    queryKey: [...FUND_TRANSACTIONS_KEY, fundAccountId, customerId],
    queryFn: () =>
      wealthApi.getFundTransactions(fundAccountId!, customerId ? { customerId } : undefined),
    enabled: isAuthenticated && !!fundAccountId,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

interface FundStatementVariables {
  fundAccountId: string;
  startDate: string;
  endDate: string;
  customerId?: string | null;
}

export const useFundStatement = () => {
  return useMutation<Blob, ApiError, FundStatementVariables>({
    mutationFn: ({ fundAccountId, startDate, endDate, customerId }) =>
      wealthApi.getFundStatement(fundAccountId, startDate, endDate, customerId ? { customerId } : undefined),
  });
};

/* ── Discounted Instruments (MTLIP / Direct Bid) ── */

export const DISCOUNTED_PRODUCTS_KEY = ["wealth", "discounted-products"] as const;
export const useDiscountedProducts = (prefix: DiscountedPrefix | null) => {
  const { isAuthenticated } = useAuthStore();
  const api = prefix ? getDiscountedApi(prefix) : null;

  return useQuery<DiscountedProductsResponse, ApiError>({
    queryKey: [...DISCOUNTED_PRODUCTS_KEY, prefix],
    queryFn: () => api!.getProducts(),
    enabled: isAuthenticated && !!api,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useDiscountedPreview = (prefix: DiscountedPrefix) => {
  const api = getDiscountedApi(prefix);
  return useMutation<
    DiscountedPreviewResponse,
    ApiError,
    DiscountedPreviewPayload
  >({
    mutationFn: (payload) => api.preview(payload),
  });
};

export const useDiscountedPurchase = (prefix: DiscountedPrefix) => {
  const api = getDiscountedApi(prefix);
  return useMutation<
    DiscountedPurchaseResponse,
    ApiError,
    DiscountedPurchasePayload
  >({
    mutationFn: (payload) => api.purchase(payload),
  });
};

/* ── Risk Appetite ── */

export const RISK_APPETITE_KEY = ["wealth", "risk-appetite"] as const;

export const useRiskAppetite = () => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<RiskAppetiteResponse, ApiError>({
    queryKey: [...RISK_APPETITE_KEY],
    queryFn: () => riskAppetiteApi.get(),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
};

/* ── Personal Savings ── */

export const PERSONAL_SAVINGS_KEY = ["wealth", "personal-savings"] as const;

export const usePersonalSavings = (customerId?: string) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<CustomerSavingsListResponse, ApiError>({
    queryKey: [...PERSONAL_SAVINGS_KEY, customerId],
    queryFn: () => wealthApi.getPersonalSavings({ customerId }),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const SAVINGS_DETAIL_KEY = ["wealth", "savings-detail"] as const;

export const useSavingsById = (uuid: string | null, customerId?: string) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<CustomerSavingsDetailResponse, ApiError>({
    queryKey: [...SAVINGS_DETAIL_KEY, uuid, customerId],
    queryFn: () => wealthApi.getSavingsById(uuid!, { customerId }),
    enabled: isAuthenticated && !!uuid,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const usePersonalSavingsPreview = () => {
  return useMutation<
    PersonalSavingsPreviewResponse,
    ApiError,
    PersonalSavingsPreviewPayload | CustomerScopedPayloadVariables<PersonalSavingsPreviewPayload>
  >({
    mutationFn: (variables) => {
      if ("payload" in variables) {
        return wealthApi.previewPersonalSavings(variables.payload, {
          customerId: variables.customerId,
        });
      }

      return wealthApi.previewPersonalSavings(variables);
    },
  });
};

export const usePersonalSavingsCreate = () => {
  return useMutation<
    PersonalSavingsCreateResponse,
    ApiError,
    PersonalSavingsCreatePayload | CustomerScopedPayloadVariables<PersonalSavingsCreatePayload>
  >({
    mutationFn: (variables) => {
      if ("payload" in variables) {
        return wealthApi.createPersonalSavings(variables.payload, {
          customerId: variables.customerId,
        });
      }

      return wealthApi.createPersonalSavings(variables);
    },
  });
};

export const SAVINGS_TRANSACTIONS_KEY = ["wealth", "savings-transactions"] as const;

export const useSavingsTransactions = (uuid: string | null, customerId?: string) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<SavingsTransactionsResponse, ApiError>({
    queryKey: [...SAVINGS_TRANSACTIONS_KEY, uuid, customerId],
    queryFn: () => wealthApi.getSavingsTransactions(uuid!, { customerId }),
    enabled: isAuthenticated && !!uuid,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useSavingsTopUp = () => {
  return useMutation<
    SavingsTopUpResponse,
    ApiError,
    { uuid: string; payload: SavingsTopUpPayload; customerId?: string }
  >({
    mutationFn: ({ uuid, payload, customerId }) =>
      wealthApi.topUpSavings(uuid, payload, { customerId }),
  });
};

export const useSavingsWithdraw = () => {
  return useMutation<
    SavingsWithdrawResponse,
    ApiError,
    { uuid: string; payload: SavingsWithdrawPayload; customerId?: string }
  >({
    mutationFn: ({ uuid, payload, customerId }) =>
      wealthApi.withdrawSavings(uuid, payload, { customerId }),
  });
};

/* ── All Savings Transactions ── */

export const ALL_SAVINGS_TRANSACTIONS_KEY = ["wealth", "all-savings-transactions"] as const;

export const useAllSavingsTransactions = (customerId?: string) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<SavingsTransactionsResponse, ApiError>({
    queryKey: [...ALL_SAVINGS_TRANSACTIONS_KEY, customerId],
    queryFn: () => wealthApi.getAllSavingsTransactions({ customerId }),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

/* ── Savings Summary ── */

export const SAVINGS_SUMMARY_KEY = ["wealth", "savings-summary"] as const;

export const useSavingsSummary = (customerId?: string) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<SavingsSummaryResponse, ApiError>({
    queryKey: [...SAVINGS_SUMMARY_KEY, customerId],
    queryFn: () => wealthApi.getSavingsSummary({ customerId }),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};
