import { useMutation, UseMutationResult } from "@tanstack/react-query";
import {
  authApi,
  SignInPayload,
  SignInTokenResponse,
  SignUpPayload,
  SignUpResponse,
  SetPasswordPayload,
  SetPasswordResponse,
  SendOtpPayload,
  SendOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from "@/lib/api/auth";
import { useAuthStore } from "@/lib/auth-store";
import { TokenManager } from "@/lib/token-manager";
import { handleApiError, ApiError } from "@/lib/axios";
import { toast } from "sonner";

export const useSignIn = (): UseMutationResult<
  SignInTokenResponse,
  ApiError,
  SignInPayload
> => {
  const { setAuthenticated, setOnboarding, setUser } = useAuthStore();

  return useMutation<SignInTokenResponse, ApiError, SignInPayload>({
    mutationFn: authApi.signIn,
    onSuccess: () => {
      setAuthenticated(true);
      setOnboarding(false);
      toast.success("Sign in successful");
    },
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
  const { setTempEmail, setOnboarding } = useAuthStore();

  return useMutation<SignUpResponse, ApiError, SignUpPayload>({
    mutationFn: authApi.signUp,
    onSuccess: (data) => {
      setTempEmail(data.data.email);
      setOnboarding(true);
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
  const { setOnboarding, setTempEmail } = useAuthStore();

  return useMutation<SetPasswordResponse, ApiError, SetPasswordPayload>({
    mutationFn: authApi.setPassword,
    onSuccess: (data) => {
      setOnboarding(false);
      setTempEmail(null);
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
  const { setTempEmail, setOnboarding } = useAuthStore();

  return useMutation<SendOtpResponse, ApiError, SendOtpPayload>({
    mutationFn: authApi.sendPasswordResetOtp,
    onSuccess: (data) => {
      setTempEmail(data.data.recipient);
      setOnboarding(true);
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
