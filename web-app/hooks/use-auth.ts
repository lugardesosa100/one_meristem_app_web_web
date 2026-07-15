import {
  authApi,
  BvnQueryPayload,
  BvnQueryResponse,
  CreatePinPayload,
  CreatePinResponse,
  DataSharingPayload,
  DataSharingResponse,
  EmailOrPhoneExistPayload,
  EmailOrPhoneExistResponse,
  ExistingCustomerPayload,
  ExistingCustomerResponse,
  ExistingSubsidiaryResponse,
  JointAccountPayload,
  JointAccountResponse,
  OccupationsResponse,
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
  SmileIDKycPayload,
  SmileIDKycResponse,
  SourceOfIncomeResponse,
  UpdateEmailPayload,
  UpdateEmailResponse,
  UpdatePhonePayload,
  UpdatePhoneResponse,
  UpdatePasswordPayload,
  UpdatePasswordResponse,
  UnlockVerificationPayload,
  UnlockVerificationResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
  VerifyPinPayload,
  VerifyPinResponse,
  OnboardProductResponse,
} from "@/lib/api/auth";
import { MessageMedium, OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { isAxiosError } from "axios";
import { ApiError, handleApiError } from "@/lib/axios";
import { TokenManager } from "@/lib/token-manager";
import { useMutation, useQuery, UseMutationResult } from "@tanstack/react-query";
import { toast } from "sonner";

export const useSignIn = (): UseMutationResult<
  SignInTokenResponse,
  ApiError,
  SignInPayload
> => {
  const { setAuthenticated, setOnboarding, clearPasswordFlow } = useAuthStore();

  return useMutation<SignInTokenResponse, ApiError, SignInPayload>({
    mutationFn: authApi.signIn,
    retry: (failureCount, error) => {
      const status = isAxiosError(error)
        ? error.response?.status
        : (error as ApiError)?.status;
      if (status === 400) return false;
      return failureCount < 1;
    },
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

export const useSmileIDKyc = (): UseMutationResult<
  SmileIDKycResponse,
  ApiError,
  SmileIDKycPayload
> => {
  return useMutation<SmileIDKycResponse, ApiError, SmileIDKycPayload>({
    mutationFn: authApi.submitSmileIDKyc,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useCheckEmailOrPhoneExist = (): UseMutationResult<
  EmailOrPhoneExistResponse,
  ApiError,
  EmailOrPhoneExistPayload
> => {
  return useMutation<EmailOrPhoneExistResponse, ApiError, EmailOrPhoneExistPayload>({
    mutationFn: authApi.checkEmailOrPhoneExist,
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
    onSuccess: (data, variables) => {
      setTempEmail(variables.email);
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

export const useUpdatePassword = (): UseMutationResult<
  UpdatePasswordResponse,
  ApiError,
  UpdatePasswordPayload
> => {
  return useMutation<UpdatePasswordResponse, ApiError, UpdatePasswordPayload>({
    mutationFn: authApi.updatePassword,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useSendOtp = (otpType: OtpType, messageMedium?: MessageMedium): UseMutationResult<
  SendOtpResponse,
  ApiError,
  Omit<SendOtpPayload, "otpType" | "messageMedium">
> => {
  return useMutation<SendOtpResponse, ApiError, Omit<SendOtpPayload, "otpType" | "messageMedium">>({
    mutationFn: (payload) => authApi.sendOtp({ ...payload, otpType, messageMedium }),
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useVerifyOtp = (otpType: OtpType): UseMutationResult<
  VerifyOtpResponse,
  ApiError,
  Omit<VerifyOtpPayload, "otpType">
> => {
  const useVerifyEndpoint = otpType === OtpType.EMAIL_VERIFICATION
    || otpType === OtpType.JOINT_EMAIL_VERIFICATION
    || otpType === OtpType.SECONDARY_EMAIL_VERIFICATION
    || otpType === OtpType.EXISTING_EMAIL_VERIFICATION;

  const verifyFn = useVerifyEndpoint
    ? authApi.verifyEmail
    : authApi.verifyOtp;

  return useMutation<VerifyOtpResponse, ApiError, Omit<VerifyOtpPayload, "otpType">>({
    mutationFn: (payload) => verifyFn({ ...payload, otpType }),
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
  Omit<SendOtpPayload, "otpType">
> => {
  const { setTempEmail, setOnboarding, setPasswordFlowType } = useAuthStore();

  return useMutation<SendOtpResponse, ApiError, Omit<SendOtpPayload, "otpType">>({
    mutationFn: (payload) => authApi.sendOtp({ ...payload, otpType: OtpType.PASSWORD_RESET }),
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
  Omit<VerifyOtpPayload, "otpType">
> => {
  return useMutation<VerifyOtpResponse, ApiError, Omit<VerifyOtpPayload, "otpType">>({
    mutationFn: (payload) => authApi.verifyOtp({ ...payload, otpType: OtpType.PASSWORD_RESET }),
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

export const useUpdatePhone = (): UseMutationResult<
  UpdatePhoneResponse,
  ApiError,
  UpdatePhonePayload
> => {
  const { setTempPhone } = useAuthStore();

  return useMutation<UpdatePhoneResponse, ApiError, UpdatePhonePayload>({
    mutationFn: authApi.updatePhone,
    onSuccess: (data, variables) => {
      setTempPhone(variables.phoneNumber);
      toast.success(data.data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useShareAllData = (): UseMutationResult<
  DataSharingResponse,
  ApiError,
  DataSharingPayload
> => {
  return useMutation<DataSharingResponse, ApiError, DataSharingPayload>({
    mutationFn: authApi.shareAllData,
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

export const useJointAccount = (): UseMutationResult<
  JointAccountResponse,
  ApiError,
  JointAccountPayload
> => {
  return useMutation<JointAccountResponse, ApiError, JointAccountPayload>({
    mutationFn: authApi.createJointAccount,
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useQueryExistingUser = (): UseMutationResult<
  ExistingCustomerResponse,
  ApiError,
  ExistingCustomerPayload
> => {
  return useMutation<ExistingCustomerResponse, ApiError, ExistingCustomerPayload>({
    mutationFn: authApi.queryExistingUser,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useExistingSubsidiary = () => {
  return useQuery<ExistingSubsidiaryResponse, ApiError>({
    queryKey: ["existingSubsidiary"],
    queryFn: authApi.getExistingSubsidiary,
    staleTime: 1000 * 60 * 30,
  });
};

export const useSecondaryUserDetails = (): UseMutationResult<
  { message: string; success: boolean },
  ApiError,
  { email: string; key: string }
> => {
  return useMutation<{ message: string; success: boolean }, ApiError, { email: string; key: string }>({
    mutationFn: authApi.getSecondaryUserDetails,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useSourceOfIncome = () => {
  return useQuery<SourceOfIncomeResponse, ApiError>({
    queryKey: ["sourceOfIncome"],
    queryFn: authApi.getSourceOfIncome,
    staleTime: 1000 * 60 * 30,
  });
};

export const useOccupations = () => {
  return useQuery<OccupationsResponse, ApiError>({
    queryKey: ["occupations"],
    queryFn: authApi.getOccupations,
    staleTime: 1000 * 60 * 30,
  });
};

export const useCreatePin = (): UseMutationResult<
  CreatePinResponse,
  ApiError,
  CreatePinPayload
> => {
  return useMutation<CreatePinResponse, ApiError, CreatePinPayload>({
    mutationFn: authApi.createPin,
    onSuccess: (data) => {
      toast.success(data.data.message);
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useVerifyPin = (): UseMutationResult<
  VerifyPinResponse,
  ApiError,
  VerifyPinPayload
> => {
  return useMutation<VerifyPinResponse, ApiError, VerifyPinPayload>({
    mutationFn: authApi.verifyPin,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
};

export const useOnboardProduct = (): UseMutationResult<
  OnboardProductResponse,
  ApiError,
  string
> => {
  return useMutation<OnboardProductResponse, ApiError, string>({
    mutationFn: authApi.onboardProduct,
  });
};

export const useUnlockAccount = (): UseMutationResult<
  UnlockVerificationResponse,
  ApiError,
  UnlockVerificationPayload
> => {
  return useMutation<UnlockVerificationResponse, ApiError, UnlockVerificationPayload>({
    mutationFn: authApi.unlockVerificationProcess,
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    },
  });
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
