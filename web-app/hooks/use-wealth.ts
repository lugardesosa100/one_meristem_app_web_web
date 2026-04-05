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
  EthicalEarningsPreviewPayload,
  EthicalEarningsPreviewResponse,
  EthicalEarningsCreatePayload,
  EthicalEarningsCreateResponse,
  MyInvestmentsResponse,
} from "@/lib/types/wealth";
import type { ApiError } from "@/lib/axios";

export const INVESTMENT_PLANS_KEY = ["wealth", "investment-plans"] as const;
export const PLAN_DETAILS_KEY = ["wealth", "plan-details"] as const;
export const MY_INVESTMENTS_KEY = ["wealth", "my-investments"] as const;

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
