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
} from "@/lib/types/wealth";
import type { ApiError } from "@/lib/axios";

interface SubscribeMutationVariables<TPayload> {
  payload: TPayload;
  customerId?: string;
}

export const INVESTMENT_PLANS_KEY = ["wealth", "investment-plans"] as const;
export const PLAN_DETAILS_KEY = ["wealth", "plan-details"] as const;
export const MY_INVESTMENTS_KEY = ["wealth", "my-investments"] as const;
export const PORTFOLIO_SUMMARY_KEY = ["wealth", "portfolio-summary"] as const;
export const PORTFOLIO_RECENT_ACTIVITY_KEY = ["wealth", "portfolio-recent-activity"] as const;

export const usePortfolioSummary = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<PortfolioSummaryResponse, ApiError>({
    queryKey: PORTFOLIO_SUMMARY_KEY,
    queryFn: () => wealthApi.getPortfolioSummary(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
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

export const useInvestmentPlans = () => {
  const { isAuthenticated } = useAuthStore();
  const { setInvestmentProducts } = useWealthStore();

  const query = useQuery<InvestmentPlansResponse, ApiError>({
    queryKey: INVESTMENT_PLANS_KEY,
    queryFn: () => wealthApi.getInvestmentPlans(),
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

export const usePlanDetails = (uuid: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<InvestmentPlanDetailsResponse, ApiError>({
    queryKey: [...PLAN_DETAILS_KEY, uuid],
    queryFn: () => wealthApi.getPlanDetails(uuid!),
    enabled: isAuthenticated && !!uuid,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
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

export const useFundEarnings = (placementId: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<FundEarningsResponse, ApiError>({
    queryKey: [...FUND_EARNINGS_KEY, placementId],
    queryFn: () => wealthApi.getFundEarnings(placementId!),
    enabled: isAuthenticated && !!placementId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useMyInvestments = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<MyInvestmentsResponse, ApiError>({
    queryKey: MY_INVESTMENTS_KEY,
    queryFn: () => wealthApi.getMyInvestments(),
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

export const useInvestmentDetail = (placementId: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<InvestmentDetailResponse, ApiError>({
    queryKey: [...INVESTMENT_DETAIL_KEY, placementId],
    queryFn: () => wealthApi.getInvestmentDetail(placementId!),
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
) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<InvestmentTransactionsResponse, ApiError>({
    queryKey: [...INVESTMENT_TRANSACTIONS_KEY, placementId, productType],
    queryFn: () =>
      wealthApi.getInvestmentTransactions(placementId!, productType!),
    enabled: isAuthenticated && !!placementId && !!productType,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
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

export const usePersonalSavings = () => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<CustomerSavingsListResponse, ApiError>({
    queryKey: PERSONAL_SAVINGS_KEY,
    queryFn: () => wealthApi.getPersonalSavings(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const SAVINGS_DETAIL_KEY = ["wealth", "savings-detail"] as const;

export const useSavingsById = (uuid: string | null) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<CustomerSavingsDetailResponse, ApiError>({
    queryKey: [...SAVINGS_DETAIL_KEY, uuid],
    queryFn: () => wealthApi.getSavingsById(uuid!),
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
    PersonalSavingsPreviewPayload
  >({
    mutationFn: (payload) => wealthApi.previewPersonalSavings(payload),
  });
};

export const usePersonalSavingsCreate = () => {
  return useMutation<
    PersonalSavingsCreateResponse,
    ApiError,
    PersonalSavingsCreatePayload
  >({
    mutationFn: (payload) => wealthApi.createPersonalSavings(payload),
  });
};

export const SAVINGS_TRANSACTIONS_KEY = ["wealth", "savings-transactions"] as const;

export const useSavingsTransactions = (uuid: string | null) => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<SavingsTransactionsResponse, ApiError>({
    queryKey: [...SAVINGS_TRANSACTIONS_KEY, uuid],
    queryFn: () => wealthApi.getSavingsTransactions(uuid!),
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
    { uuid: string; payload: SavingsTopUpPayload }
  >({
    mutationFn: ({ uuid, payload }) => wealthApi.topUpSavings(uuid, payload),
  });
};

export const useSavingsWithdraw = () => {
  return useMutation<
    SavingsWithdrawResponse,
    ApiError,
    { uuid: string; payload: SavingsWithdrawPayload }
  >({
    mutationFn: ({ uuid, payload }) => wealthApi.withdrawSavings(uuid, payload),
  });
};

/* ── All Savings Transactions ── */

export const ALL_SAVINGS_TRANSACTIONS_KEY = ["wealth", "all-savings-transactions"] as const;

export const useAllSavingsTransactions = () => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<SavingsTransactionsResponse, ApiError>({
    queryKey: ALL_SAVINGS_TRANSACTIONS_KEY,
    queryFn: () => wealthApi.getAllSavingsTransactions(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

/* ── Savings Summary ── */

export const SAVINGS_SUMMARY_KEY = ["wealth", "savings-summary"] as const;

export const useSavingsSummary = () => {
  const { isAuthenticated } = useAuthStore();
  return useQuery<SavingsSummaryResponse, ApiError>({
    queryKey: SAVINGS_SUMMARY_KEY,
    queryFn: () => wealthApi.getSavingsSummary(),
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};
