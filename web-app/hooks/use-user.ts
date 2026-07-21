import {
  userApi,
  UserProfileResponse,
  AllInstrumentsResponse,
  CreateDependentPayload,
  CreateDependentResponse,
  NextOfKinPayload,
  NextOfKinResponse,
  GetAvatarsResponse,
  UpdateProfilePicturePayload,
  UpdateProfilePictureResponse,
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
        phoneNumberVerified: profile.phoneNumberVerified,
        onboardingCompleted: profile.onboardingCompleted,
        pinSet: profile.pinSet,
        interestFreeInvestmentSet: profile.interestFreeInvestmentSet,
        allDataShared: profile.allDataShared,
        maritalStatus: profile.maritalStatus,
        avatarUrl: profile.avatarUrl ?? profile.image ?? profile.avatar,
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

export const ALL_INSTRUMENTS_QUERY_KEY = ["user", "all-instruments"] as const;

export const useAllInstruments = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<AllInstrumentsResponse, ApiError>({
    queryKey: ALL_INSTRUMENTS_QUERY_KEY,
    queryFn: userApi.getAllInstruments,
    enabled: isAuthenticated,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 1,
  });
};

export const NEXT_OF_KIN_QUERY_KEY = ["user", "next-of-kin"] as const;

export const useNextOfKin = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<NextOfKinResponse, ApiError>({
    queryKey: NEXT_OF_KIN_QUERY_KEY,
    queryFn: userApi.getNextOfKin,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
  });
};

export const useCreateNextOfKin = () => {
  const queryClient = useQueryClient();

  return useMutation<NextOfKinResponse, ApiError, NextOfKinPayload>({
    mutationFn: userApi.createNextOfKin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NEXT_OF_KIN_QUERY_KEY });
    },
  });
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

export const AVATARS_QUERY_KEY = ["user", "avatars"] as const;

export const useAvatars = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<GetAvatarsResponse, ApiError>({
    queryKey: AVATARS_QUERY_KEY,
    queryFn: userApi.getAvatars,
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
};

export const useUpdateProfilePicture = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateProfilePictureResponse, ApiError, UpdateProfilePicturePayload>({
    mutationFn: userApi.updateProfilePicture,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    },
  });
};
