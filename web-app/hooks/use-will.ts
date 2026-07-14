import { useQuery } from "@tanstack/react-query";
import { willApi } from "@/lib/api/will";
import { useAuthStore } from "@/store";
import type { PfaListResponse } from "@/lib/types/will";
import type { ApiError } from "@/lib/axios";

export const WILL_PFA_LIST_KEY = ["will", "pfa-list"] as const;

export const usePfaList = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<PfaListResponse, ApiError>({
    queryKey: WILL_PFA_LIST_KEY,
    queryFn: () => willApi.getPfaList(),
    enabled: isAuthenticated,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};
