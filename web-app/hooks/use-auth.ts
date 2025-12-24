import {
  authApi,
  BvnQueryPayload,
  BvnQueryResponse,
  PasswordResetPayload,
  PasswordResetResponse,
  SendOtpPayload,
  SendOtpResponse,
  SetPasswordPayload,
  SetPasswordResponse,
  SignInPayload,
  SignInTokenResponse,
  SignUpPayload,
  SignUpResponse,
  UpdateEmailPayload,
  UpdateEmailResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from "@/lib/api/auth";
import { useAuthStore } from "@/store";
import { ApiError, handleApiError } from "@/lib/axios";
import { TokenManager } from "@/lib/token-manager";
import { useMutation, UseMutationResult } from "@tanstack/react-query";
import { toast } from "sonner";

export const useSignIn = (): UseMutationResult<
  SignInTokenResponse,
  ApiError,
  SignInPayload
> => {
  const { setAuthenticated, setOnboarding, clearPasswordFlow } = useAuthStore();

  return useMutation<SignInTokenResponse, ApiError, SignInPayload>({
    mutationFn: authApi.signIn,
    onSuccess: () => {
      setAuthenticated(true);
      setOnboarding(false);
      clearPasswordFlow();
      toast.success("Sign in successful");
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useBvnQuery = (): UseMutationResult<
  BvnQueryResponse,
  ApiError,
  BvnQueryPayload
> => {
  return useMutation<BvnQueryResponse, ApiError, BvnQueryPayload>({
    mutationFn: authApi.queryBvn,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useSignUp = (): UseMutationResult<
  SignUpResponse,
  ApiError,
  SignUpPayload
> => {
  const { setTempEmail, setOnboarding, setPasswordFlowType } = useAuthStore();

  return useMutation<SignUpResponse, ApiError, SignUpPayload>({
    mutationFn: authApi.signUp,
    onSuccess: (data) => {
      setTempEmail(data.data.email);
      setOnboarding(true);
      setPasswordFlowType("signup");
      toast.success(data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useSetPassword = (): UseMutationResult<
  SetPasswordResponse,
  ApiError,
  SetPasswordPayload
> => {
  const { setOnboarding } = useAuthStore();

  return useMutation<SetPasswordResponse, ApiError, SetPasswordPayload>({
    mutationFn: authApi.setPassword,
    onSuccess: (data) => {
      setOnboarding(false);
      toast.success(data.data.message);
      // Note: clearPasswordFlow() is called by the component after navigation
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useResetPassword = (): UseMutationResult<
  PasswordResetResponse,
  ApiError,
  PasswordResetPayload
> => {
  const { setOnboarding } = useAuthStore();

  return useMutation<PasswordResetResponse, ApiError, PasswordResetPayload>({
    mutationFn: authApi.resetPassword,
    onSuccess: (data) => {
      setOnboarding(false);
      toast.success(data.data.message);
      // Note: clearPasswordFlow() is called by the component after navigation
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useSendSignUpOtp = (): UseMutationResult<
  SendOtpResponse,
  ApiError,
  SendOtpPayload
> => {
  return useMutation<SendOtpResponse, ApiError, SendOtpPayload>({
    mutationFn: authApi.sendSignUpOtp,
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useVerifySignUpOtp = (): UseMutationResult<
  VerifyOtpResponse,
  ApiError,
  VerifyOtpPayload
> => {
  return useMutation<VerifyOtpResponse, ApiError, VerifyOtpPayload>({
    mutationFn: authApi.verifySignUpOtp,
    onSuccess: (data) => {
      toast.success(data.data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useSendPasswordResetOtp = (): UseMutationResult<
  SendOtpResponse,
  ApiError,
  SendOtpPayload
> => {
  const { setTempEmail, setOnboarding, setPasswordFlowType } = useAuthStore();

  return useMutation<SendOtpResponse, ApiError, SendOtpPayload>({
    mutationFn: authApi.sendPasswordResetOtp,
    onSuccess: (data) => {
      setTempEmail(data.data.recipient);
      setOnboarding(true);
      setPasswordFlowType("forgot-password");
      toast.success(data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useVerifyPasswordResetOtp = (): UseMutationResult<
  VerifyOtpResponse,
  ApiError,
  VerifyOtpPayload
> => {
  return useMutation<VerifyOtpResponse, ApiError, VerifyOtpPayload>({
    mutationFn: authApi.verifyPasswordResetOtp,
    onSuccess: (data) => {
      toast.success(data.data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useUpdateEmail = (): UseMutationResult<
  UpdateEmailResponse,
  ApiError,
  UpdateEmailPayload
> => {
  const { setTempEmail } = useAuthStore();

  return useMutation<UpdateEmailResponse, ApiError, UpdateEmailPayload>({
    mutationFn: authApi.updateEmail,
    onSuccess: (data, variables) => {
      setTempEmail(variables.newEmail);
      toast.success(data.data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useLogout = () => {
  const { logout } = useAuthStore();

  return () => {
    TokenManager.clearAllTokens();
    logout();
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
  };
};

export const useAuth = () => {
  const authStore = useAuthStore();
  const logout = useLogout();

  return {
    ...authStore,
    logout,
    isTokenValid: TokenManager.hasValidToken(),
  };
};
