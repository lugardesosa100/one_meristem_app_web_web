import {
  userApi,
  UserProfileResponse,
  CreateDependentPayload,
  CreateDependentResponse,
} from "@/lib/api/user";
import { useAuthStore, User } from "@/store";
import { ApiError, handleApiError } from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export const USER_QUERY_KEY = ["user", "profile"] as const;

export const useUserProfile = () => {
  const { setUser, isAuthenticated } = useAuthStore();

  const query = useQuery<UserProfileResponse, ApiError>({
    queryKey: USER_QUERY_KEY,
    queryFn: userApi.getProfile,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });

  useEffect(() => {
    if (query.data) {
      const profileData = query.data.data;
      const profile = profileData.usersDetails;
      setUser({
        id: profile.id,
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        phoneNumber: profile.phoneNumber,
        status: profile.status,
        dependentCount: profileData.dependents.length,
        middlewareCustomerId: profile.middlewareCustomerId,
        referralCode: profile.referralCode,
        passwordSet: profile.passwordSet,
        emailVerified: profile.emailVerified,
        onboardingCompleted: profile.onboardingCompleted,
        pinSet: profile.pinSet,
        interestFreeInvestmentSet: profile.interestFreeInvestmentSet,
        allDataShared: profile.allDataShared,
        userInstruments: profileData.userInstrumentResponses,
        userOptions: profileData.userOptionResponses,
      });
    }
  }, [query.data, setUser]);

  return query;
};

export const useUser = (): {
  user: User | null;
  isLoading: boolean;
  error: ApiError | null;
  refetch: () => void;
} => {
  const { user } = useAuthStore();
  const { isLoading, error, refetch } = useUserProfile();

  return {
    user,
    isLoading,
    error: error ? handleApiError(error) : null,
    refetch,
  };
};

export const useCreateDependent = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation<CreateDependentResponse, ApiError, CreateDependentPayload>({
    mutationFn: (payload) =>
      userApi.createDependent(payload, user?.middlewareCustomerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    },
  });
};
