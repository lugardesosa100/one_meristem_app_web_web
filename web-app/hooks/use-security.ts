import { useMutation } from "@tanstack/react-query";
import { securityApi } from "@/lib/api/security";
import { handleApiError, type ApiError } from "@/lib/axios";
import type {
  StartSecurityProcessPayload,
  StartSecurityProcessResponse,
  InitiateSecurityPayload,
  SecurityActionResponse,
  VerifySecurityPayload,
} from "@/lib/types/security";
import { toast } from "sonner";

export const useStartSecurityProcess = () => {
  return useMutation<StartSecurityProcessResponse, ApiError, StartSecurityProcessPayload>({
    mutationFn: (payload) => securityApi.startProcess(payload),
    retry: false,
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useInitiateSecurityStep = () => {
  return useMutation<SecurityActionResponse, ApiError, InitiateSecurityPayload>({
    mutationFn: (payload) => securityApi.initiate(payload),
    retry: false,
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};

export const useVerifySecurityStep = () => {
  return useMutation<SecurityActionResponse, ApiError, VerifySecurityPayload>({
    mutationFn: (payload) => securityApi.verify(payload),
    retry: false,
    onError: (error) => {
      toast.error(handleApiError(error).message);
    },
  });
};
