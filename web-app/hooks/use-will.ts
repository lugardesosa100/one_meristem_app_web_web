import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { willApi } from "@/lib/api/will";
import { useAuthStore } from "@/store";
import type {
  PfaListResponse,
  BeneficiariesResponse,
  BeneficiaryResponse,
  AddBeneficiaryPayload,
  BankDetailsResponse,
  BankDetailResponse,
  AddBankDetailPayload,
  ExecutorsResponse,
  ExecutorResponse,
  AddExecutorPayload,
  SharesResponse,
  ShareResponse,
  AddSharePayload,
  WillDeleteResponse,
  WillApplicationResponse,
  WillApplicationsResponse,
  SavePersonalInfoPayload,
  SaveAssetDetailsPayload,
  SaveBeneficiariesStagePayload,
  CheckoutPayload,
} from "@/lib/types/will";
import { handleApiError, type ApiError } from "@/lib/axios";

export const WILL_PFA_LIST_KEY = ["will", "pfa-list"] as const;
export const WILL_BENEFICIARIES_KEY = ["will", "beneficiaries"] as const;
export const WILL_BANK_DETAILS_KEY = ["will", "bank-details"] as const;
export const WILL_EXECUTORS_KEY = ["will", "executors"] as const;
export const WILL_SHARES_KEY = ["will", "shares"] as const;
export const WILL_APPLICATIONS_KEY = ["will", "applications"] as const;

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

/* ── Beneficiaries ── */

export const useBeneficiaries = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<BeneficiariesResponse, ApiError>({
    queryKey: WILL_BENEFICIARIES_KEY,
    queryFn: () => willApi.getBeneficiaries(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useAddBeneficiary = () => {
  const queryClient = useQueryClient();

  return useMutation<BeneficiaryResponse, ApiError, AddBeneficiaryPayload>({
    mutationFn: (payload) => willApi.addBeneficiary(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_BENEFICIARIES_KEY });
      toast.success("Beneficiary added successfully.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useDeleteBeneficiary = () => {
  const queryClient = useQueryClient();

  return useMutation<WillDeleteResponse, ApiError, number>({
    mutationFn: (id) => willApi.deleteBeneficiary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_BENEFICIARIES_KEY });
      toast.success("Beneficiary removed.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

/* ── Bank Details ── */

export const useWillBankDetails = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<BankDetailsResponse, ApiError>({
    queryKey: WILL_BANK_DETAILS_KEY,
    queryFn: () => willApi.getBankDetails(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useAddWillBankDetail = () => {
  const queryClient = useQueryClient();

  return useMutation<BankDetailResponse, ApiError, AddBankDetailPayload>({
    mutationFn: (payload) => willApi.addBankDetail(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_BANK_DETAILS_KEY });
      toast.success("Bank details added successfully.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useDeleteWillBankDetail = () => {
  const queryClient = useQueryClient();

  return useMutation<WillDeleteResponse, ApiError, number>({
    mutationFn: (id) => willApi.deleteBankDetail(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_BANK_DETAILS_KEY });
      toast.success("Bank details removed.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

/* ── Executors ── */

export const useWillExecutors = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<ExecutorsResponse, ApiError>({
    queryKey: WILL_EXECUTORS_KEY,
    queryFn: () => willApi.getExecutors(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useAddWillExecutor = () => {
  const queryClient = useQueryClient();

  return useMutation<ExecutorResponse, ApiError, AddExecutorPayload>({
    mutationFn: (payload) => willApi.addExecutor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_EXECUTORS_KEY });
      toast.success("Executor added successfully.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useDeleteWillExecutor = () => {
  const queryClient = useQueryClient();

  return useMutation<WillDeleteResponse, ApiError, number>({
    mutationFn: (id) => willApi.deleteExecutor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_EXECUTORS_KEY });
      toast.success("Executor removed.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

/* ── Shares ── */

export const useWillShares = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<SharesResponse, ApiError>({
    queryKey: WILL_SHARES_KEY,
    queryFn: () => willApi.getShares(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useAddWillShare = () => {
  const queryClient = useQueryClient();

  return useMutation<ShareResponse, ApiError, AddSharePayload>({
    mutationFn: (payload) => willApi.addShare(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_SHARES_KEY });
      toast.success("Shares added successfully.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useDeleteWillShare = () => {
  const queryClient = useQueryClient();

  return useMutation<WillDeleteResponse, ApiError, number>({
    mutationFn: (id) => willApi.deleteShare(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_SHARES_KEY });
      toast.success("Shares removed.");
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

/* ── Will Application (staged Simple Will flow) ── */

export const useWillApplications = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<WillApplicationsResponse, ApiError>({
    queryKey: WILL_APPLICATIONS_KEY,
    queryFn: () => willApi.getApplications(),
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useWillApplication = (uuid: string | null) => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<WillApplicationResponse, ApiError>({
    queryKey: [...WILL_APPLICATIONS_KEY, uuid],
    queryFn: () => willApi.getApplication(uuid!),
    enabled: isAuthenticated && !!uuid,
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useInitiateWill = () => {
  return useMutation<WillApplicationResponse, ApiError, void>({
    mutationFn: () => willApi.initiateWill(),
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useSavePersonalInfo = () => {
  return useMutation<WillApplicationResponse, ApiError, { uuid: string; payload: SavePersonalInfoPayload }>({
    mutationFn: ({ uuid, payload }) => willApi.savePersonalInfo(uuid, payload),
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useSaveAssetDetails = () => {
  return useMutation<WillApplicationResponse, ApiError, { uuid: string; payload: SaveAssetDetailsPayload }>({
    mutationFn: ({ uuid, payload }) => willApi.saveAssetDetails(uuid, payload),
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useSaveBeneficiariesStage = () => {
  return useMutation<
    WillApplicationResponse,
    ApiError,
    { uuid: string; payload: SaveBeneficiariesStagePayload }
  >({
    mutationFn: ({ uuid, payload }) => willApi.saveBeneficiariesStage(uuid, payload),
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useCheckoutWill = () => {
  const queryClient = useQueryClient();

  return useMutation<WillApplicationResponse, ApiError, { uuid: string; payload: CheckoutPayload }>({
    mutationFn: ({ uuid, payload }) => willApi.checkoutWill(uuid, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WILL_APPLICATIONS_KEY });
    },
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};
