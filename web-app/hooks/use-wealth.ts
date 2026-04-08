import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { wealthApi } from "@/lib/api/wealth";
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
  FixedIncomeFundTopUpPayload,
  FixedIncomeFundTopUpResponse,
  FundEarningsResponse,
} from "@/lib/types/wealth";
import type { ApiError } from "@/lib/axios";

export const INVESTMENT_PLANS_KEY = ["wealth", "investment-plans"] as const;
export const PLAN_DETAILS_KEY = ["wealth", "plan-details"] as const;
export const MY_INVESTMENTS_KEY = ["wealth", "my-investments"] as const;
export const PORTFOLIO_SUMMARY_KEY = ["wealth", "portfolio-summary"] as const;
export const PORTFOLIO_RECENT_ACTIVITY_KEY = ["wealth", "portfolio-recent-activity"] as const;

export const usePortfolioSummary = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<PortfolioSummaryResponse, ApiError>({
    queryKey: PORTFOLIO_SUMMARY_KEY,
    queryFn: wealthApi.getPortfolioSummary,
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
    queryFn: wealthApi.getRecentPortfolioActivity,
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
    queryFn: wealthApi.getInvestmentPlans,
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
    mutationFn: wealthApi.previewFixedDeposit,
  });
};

export const useFixedDepositCreate = () => {
  return useMutation<
    FixedDepositCreateResponse,
    ApiError,
    FixedDepositCreatePayload
  >({
    mutationFn: wealthApi.createFixedDeposit,
  });
};

export const useFixedDepositLiquidate = () => {
  return useMutation<
    FixedDepositLiquidateResponse,
    ApiError,
    FixedDepositLiquidatePayload
  >({
    mutationFn: wealthApi.liquidateFixedDeposit,
  });
};

export const useEthicalEarningsPreview = () => {
  return useMutation<
    EthicalEarningsPreviewResponse,
    ApiError,
    EthicalEarningsPreviewPayload
  >({
    mutationFn: wealthApi.previewEthicalEarnings,
  });
};

export const useEthicalEarningsCreate = () => {
  return useMutation<
    EthicalEarningsCreateResponse,
    ApiError,
    EthicalEarningsCreatePayload
  >({
    mutationFn: wealthApi.createEthicalEarnings,
  });
};

export const useMoneyMarketFundPreview = () => {
  return useMutation<
    MoneyMarketFundPreviewResponse,
    ApiError,
    MoneyMarketFundPreviewPayload
  >({
    mutationFn: wealthApi.previewMoneyMarketFund,
  });
};

export const useMoneyMarketFundSubscribe = () => {
  return useMutation<
    MoneyMarketFundSubscribeResponse,
    ApiError,
    MoneyMarketFundSubscribePayload
  >({
    mutationFn: wealthApi.subscribeMoneyMarketFund,
  });
};

export const useEquityMarketFundPreview = () => {
  return useMutation<
    EquityMarketFundPreviewResponse,
    ApiError,
    EquityMarketFundPreviewPayload
  >({
    mutationFn: wealthApi.previewEquityMarketFund,
  });
};

export const useEquityMarketFundSubscribe = () => {
  return useMutation<
    EquityMarketFundSubscribeResponse,
    ApiError,
    EquityMarketFundSubscribePayload
  >({
    mutationFn: wealthApi.subscribeEquityMarketFund,
  });
};

export const useFixedIncomeFundPreview = () => {
  return useMutation<
    FixedIncomeFundPreviewResponse,
    ApiError,
    FixedIncomeFundPreviewPayload
  >({
    mutationFn: wealthApi.previewFixedIncomeFund,
  });
};

export const useFixedIncomeFundSubscribe = () => {
  return useMutation<
    FixedIncomeFundSubscribeResponse,
    ApiError,
    FixedIncomeFundSubscribePayload
  >({
    mutationFn: wealthApi.subscribeFixedIncomeFund,
  });
};

export const useMoneyMarketFundTopUp = () => {
  return useMutation<
    MoneyMarketFundTopUpResponse,
    ApiError,
    MoneyMarketFundTopUpPayload
  >({
    mutationFn: wealthApi.topUpMoneyMarketFund,
  });
};

export const useFixedIncomeFundTopUp = () => {
  return useMutation<
    FixedIncomeFundTopUpResponse,
    ApiError,
    FixedIncomeFundTopUpPayload
  >({
    mutationFn: wealthApi.topUpFixedIncomeFund,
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
    queryFn: wealthApi.getMyInvestments,
    enabled: isAuthenticated,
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
