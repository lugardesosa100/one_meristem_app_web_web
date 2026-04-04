import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { wealthApi } from "@/lib/api/wealth";
import { useWealthStore } from "@/store";
import { useAuthStore } from "@/store";
import type { InvestmentPlansResponse } from "@/lib/types/wealth";
import type { ApiError } from "@/lib/axios";

export const INVESTMENT_PLANS_KEY = ["wealth", "investment-plans"] as const;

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
