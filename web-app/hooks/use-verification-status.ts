import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import {
  authApi,
  GetOnboardingDetailsResponse,
  ValidateNinPayload,
  ValidateNinResponse,
} from "@/lib/api/auth";
import { VerificationStatus } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { useAllInstruments } from "@/hooks/use-user";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { ApiError, handleApiError } from "@/lib/axios";
import { toast } from "sonner";

export const ONBOARDING_DETAILS_KEY = ["user", "onboarding-details"] as const;

/** `users/onboard/*` endpoints require the numeric subsidiary id, resolved from the instrument list by code. */
export function useCurrentSubsidiaryNumericId(): string | undefined {
  const { subsidiary } = useSubsidiary();
  const { data: allInstrumentsData } = useAllInstruments();

  return useMemo(() => {
    const match = allInstrumentsData?.data?.userInstrumentResponses?.find(
      (i) => i.code === subsidiary.shortName
    );
    return match?.id?.toString();
  }, [allInstrumentsData, subsidiary.shortName]);
}

export const useOnboardingDetails = () => {
  const { isAuthenticated } = useAuthStore();
  const subsidiaryId = useCurrentSubsidiaryNumericId();

  return useQuery<GetOnboardingDetailsResponse, ApiError>({
    queryKey: [...ONBOARDING_DETAILS_KEY, subsidiaryId],
    queryFn: () => authApi.getOnboardingDetails(subsidiaryId!),
    enabled: isAuthenticated && !!subsidiaryId,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 3,
    refetchOnWindowFocus: false,
  });
};

export interface VerificationTask {
  id: "bvn" | "nin" | "address";
  type: string;
  title: string;
  description: string;
  status: VerificationStatus;
  completed: boolean;
}

export interface VerificationStatistics {
  completedCount: number;
  totalCount: number;
  percentage: number;
  percentageDisplay: number;
  isFullyComplete: boolean;
}

export const useVerificationStatus = () => {
  const { data: onboardingResponse, isLoading, refetch } = useOnboardingDetails();
  const onboardingDetails = useMemo(() => onboardingResponse?.data ?? [], [onboardingResponse]);

  const getStatus = (type: string): VerificationStatus => {
    const requirement = onboardingDetails.find((d) => d.requirementName === type);
    return requirement?.status ?? VerificationStatus.NOT_STARTED;
  };

  const verificationTasks: VerificationTask[] = useMemo(() => {
    const build = (id: VerificationTask["id"], type: string, title: string, description: string): VerificationTask => {
      const status = getStatus(type);
      return { id, type, title, description, status, completed: status === VerificationStatus.APPROVED };
    };

    return [
      build("bvn", "BVN", "Biometrics Verification", "Secure your account and unlock more features"),
      build("nin", "NIN", "NIN Verification", "Submit your national ID for confirmation"),
      build("address", "PROOF_OF_ADDRESS", "Address Verification", "Confirm your address to secure account"),
    ];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onboardingDetails]);

  const statistics: VerificationStatistics = useMemo(() => {
    const completedCount = verificationTasks.filter((t) => t.completed).length;
    const totalCount = verificationTasks.length;
    const percentage = totalCount > 0 ? completedCount / totalCount : 0;
    return {
      completedCount,
      totalCount,
      percentage,
      percentageDisplay: Math.round(percentage * 100),
      isFullyComplete: completedCount === totalCount,
    };
  }, [verificationTasks]);

  return { verificationTasks, statistics, isLoading, refetchOnboarding: refetch };
};

export const useValidateNin = (): UseMutationResult<ValidateNinResponse, ApiError, ValidateNinPayload> => {
  const queryClient = useQueryClient();
  const subsidiaryId = useCurrentSubsidiaryNumericId();

  return useMutation<ValidateNinResponse, ApiError, ValidateNinPayload>({
    mutationFn: (payload) => {
      if (!subsidiaryId) {
        return Promise.reject(new Error("Could not resolve your subsidiary. Please refresh and try again."));
      }
      return authApi.validateNin(payload, subsidiaryId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ONBOARDING_DETAILS_KEY });
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};
