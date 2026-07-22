import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userApi, type CreateSpousePayload, type CreateSpouseResponse, type GetSpouseResponse } from "@/lib/api/user";
import { authApi, type CountriesResponse } from "@/lib/api/auth";
import { useAuthStore } from "@/store";
import { USER_QUERY_KEY } from "@/hooks/use-user";
import { handleApiError, type ApiError } from "@/lib/axios";
import { hasMaritalStatusSet, isMarriedStatusCode } from "@/lib/marital-status-form";

export const SPOUSE_QUERY_KEY = ["user", "spouse"] as const;
// Same key proof-of-address-flow.tsx uses for GET users/onboard/countries — sharing it means
// this hook reuses that cache entry instead of triggering a second fetch.
export const ONBOARD_COUNTRIES_QUERY_KEY = ["onboard-countries"] as const;

export function useMaritalStatus() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();

  const profileMaritalStatus = user?.maritalStatus;
  const hasMaritalStatus = hasMaritalStatusSet(profileMaritalStatus);
  const isMarriedOnProfile = isMarriedStatusCode(profileMaritalStatus);

  const spouseQuery = useQuery<GetSpouseResponse, ApiError>({
    queryKey: SPOUSE_QUERY_KEY,
    queryFn: () => userApi.getSpouse(),
    enabled: isAuthenticated && hasMaritalStatus && isMarriedOnProfile,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const countriesQuery = useQuery<CountriesResponse, ApiError>({
    queryKey: ONBOARD_COUNTRIES_QUERY_KEY,
    queryFn: () => authApi.getCountries(),
    enabled: isAuthenticated,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  const saveMutation = useMutation<CreateSpouseResponse, ApiError, CreateSpousePayload>({
    mutationFn: (payload) => userApi.createSpouse(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: SPOUSE_QUERY_KEY }),
      ]);
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });

  return {
    profileMaritalStatus,
    hasMaritalStatus,
    isMarriedOnProfile,
    spouse: spouseQuery.data?.data ?? null,
    isLoading: countriesQuery.isLoading || (hasMaritalStatus && isMarriedOnProfile && spouseQuery.isLoading),
    countries: countriesQuery.data?.data ?? [],
    saveMaritalStatus: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
}
