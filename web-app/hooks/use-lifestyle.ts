import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { lifestyleApi } from "@/lib/api/lifestyle";
import { useAuthStore } from "@/store";
import type {
  LifestyleTransactionData,
  LifestyleTransactionStep,
  LifestyleTransactionResponse,
  TransactionInitiateRequest,
  TransactionVerifyRequest,
  TransactionActionResponse,
  PurchaseAirtimePayload,
  DataPlansResponse,
  BuyDataPayload,
  ElectricityProvidersResponse,
  ValidateElectricityPayload,
  ValidateElectricityResponse,
  BuyElectricityPayload,
  CableProductsResponse,
  DstvGotvProvider,
  ValidateDstvGotvPayload,
  ValidateDstvGotvResponse,
  BuyDstvGotvPayload,
  ValidateStartimesPayload,
  ValidateStartimesResponse,
  BuyStartimesPayload,
} from "@/lib/types/lifestyle";
import { handleApiError, type ApiError } from "@/lib/axios";
import { toast } from "sonner";

export const LIFESTYLE_DATA_PLANS_KEY = ["lifestyle", "data-plans"] as const;
export const LIFESTYLE_ELECTRICITY_PROVIDERS_KEY = ["lifestyle", "electricity-providers"] as const;
export const LIFESTYLE_DSTV_GOTV_PRODUCTS_KEY = ["lifestyle", "dstv-gotv-products"] as const;
export const LIFESTYLE_STARTIMES_PRODUCTS_KEY = ["lifestyle", "startimes-products"] as const;

// ---------- Transaction processing (initiate / verify) ----------

export const useInitiateLifestyleTransaction = () => {
  return useMutation<TransactionActionResponse, ApiError, TransactionInitiateRequest>({
    mutationFn: (payload) => lifestyleApi.initiateTransaction(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useVerifyLifestyleTransaction = () => {
  return useMutation<TransactionActionResponse, ApiError, TransactionVerifyRequest>({
    mutationFn: (payload) => lifestyleApi.verifyTransaction(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

// ---------- Airtime ----------

export const useBuyAirtime = () => {
  return useMutation<LifestyleTransactionResponse, ApiError, PurchaseAirtimePayload>({
    mutationFn: (payload) => lifestyleApi.buyAirtime(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

// ---------- Data ----------

export const useDataPlans = (network: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<DataPlansResponse, ApiError>({
    queryKey: [...LIFESTYLE_DATA_PLANS_KEY, network],
    queryFn: () => lifestyleApi.getDataPlans(network!),
    enabled: isAuthenticated && !!network,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};

export const useBuyData = () => {
  return useMutation<LifestyleTransactionResponse, ApiError, BuyDataPayload>({
    mutationFn: (payload) => lifestyleApi.buyData(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

// ---------- Electricity ----------

export const useElectricityProviders = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<ElectricityProvidersResponse, ApiError>({
    queryKey: LIFESTYLE_ELECTRICITY_PROVIDERS_KEY,
    queryFn: () => lifestyleApi.getElectricityProviders(),
    enabled: isAuthenticated,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};

export const useValidateElectricity = () => {
  return useMutation<ValidateElectricityResponse, ApiError, ValidateElectricityPayload>({
    mutationFn: (payload) => lifestyleApi.validateElectricity(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useBuyElectricity = () => {
  return useMutation<LifestyleTransactionResponse, ApiError, BuyElectricityPayload>({
    mutationFn: (payload) => lifestyleApi.buyElectricity(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

// ---------- Cable TV — DSTV / GOTV ----------

export const useDstvGotvProducts = (cableTV: DstvGotvProvider | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<CableProductsResponse, ApiError>({
    queryKey: [...LIFESTYLE_DSTV_GOTV_PRODUCTS_KEY, cableTV],
    queryFn: () => lifestyleApi.getDstvGotvProducts(cableTV!),
    enabled: isAuthenticated && !!cableTV,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};

export const useValidateDstvGotv = () => {
  return useMutation<ValidateDstvGotvResponse, ApiError, ValidateDstvGotvPayload>({
    mutationFn: (payload) => lifestyleApi.validateDstvGotv(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useBuyDstvGotv = () => {
  return useMutation<LifestyleTransactionResponse, ApiError, BuyDstvGotvPayload>({
    mutationFn: (payload) => lifestyleApi.buyDstvGotv(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

// ---------- Cable TV — Startimes ----------

export const useStartimesProducts = (enabled: boolean) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<CableProductsResponse, ApiError>({
    queryKey: LIFESTYLE_STARTIMES_PRODUCTS_KEY,
    queryFn: () => lifestyleApi.getStartimesProducts(),
    enabled: isAuthenticated && enabled,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 2,
  });
};

export const useValidateStartimes = () => {
  return useMutation<ValidateStartimesResponse, ApiError, ValidateStartimesPayload>({
    mutationFn: (payload) => lifestyleApi.validateStartimes(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useBuyStartimes = () => {
  return useMutation<LifestyleTransactionResponse, ApiError, BuyStartimesPayload>({
    mutationFn: (payload) => lifestyleApi.buyStartimes(payload),
    retry: false,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

// ---------- Shared post-purchase PIN verification flow ----------
// Every lifestyle purchase (airtime/data/electricity/cable) returns a transaction
// with `requiredSteps.steps` after the initial "buy" call. This mirrors the wallet
// withdrawal buy -> initiate -> verify pattern, scoped to a single PIN step.

export function useLifestyleVerificationFlow(onVerified: () => void) {
  const [transactionId, setTransactionId] = useState<number | null>(null);
  const [pendingSteps, setPendingSteps] = useState<LifestyleTransactionStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { mutate: initiate, isPending: isInitiating } = useInitiateLifestyleTransaction();
  const { mutate: verify, isPending: isVerifying } = useVerifyLifestyleTransaction();

  const currentStep = pendingSteps[currentStepIndex];

  const initiateStep = (id: number, type: LifestyleTransactionStep["type"]) => {
    initiate({ transactionId: id, verificationType: type ?? "PIN" });
  };

  const begin = (data: LifestyleTransactionData): "verify" | "success" => {
    const outstanding = (data.requiredSteps?.steps ?? []).filter((s) => s.status !== "VERIFIED");
    setTransactionId(data.id);
    if (outstanding.length === 0) {
      onVerified();
      return "success";
    }
    setPendingSteps(outstanding);
    setCurrentStepIndex(0);
    initiateStep(data.id, outstanding[0]?.type);
    return "verify";
  };

  const submitPin = () => {
    if (!transactionId || !currentStep) return;

    verify(
      {
        transactionId,
        verificationRequest: { type: currentStep.type ?? "PIN", requestPayload: { input: pin } },
      },
      {
        onSuccess: (response) => {
          if (response.data.success === false) {
            setPin("");
            setError(response.data.message || "Verification failed. Please try again.");
            return;
          }

          setPin("");
          setError(null);

          const nextIndex = currentStepIndex + 1;
          if (nextIndex < pendingSteps.length) {
            setCurrentStepIndex(nextIndex);
            initiateStep(transactionId, pendingSteps[nextIndex]?.type);
          } else {
            onVerified();
          }
        },
        onError: () => {
          setPin("");
          setError("Verification failed. Please try again.");
        },
      }
    );
  };

  const reset = () => {
    setTransactionId(null);
    setPendingSteps([]);
    setCurrentStepIndex(0);
    setPin("");
    setError(null);
  };

  return {
    transactionId,
    pin,
    setPin,
    error,
    isInitiating,
    isVerifying,
    begin,
    submitPin,
    reset,
  };
}
