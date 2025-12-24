import { axiosInstance } from "../axios";
import { TokenManager } from "../token-manager";

export interface BvnQueryPayload {
  bvn: string;
  idType: "BVN";
  country: "NG";
}

export interface BvnQueryResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    email: string;
    emailVerified: boolean;
    passwordSet: boolean;
  };
}

export interface OnboardingTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface SignInTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface SignUpPayload {
  bvn: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

export interface SignUpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    status: number;
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
  };
}

export interface SetPasswordPayload {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SetPasswordResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
}

export interface PasswordResetPayload {
  recipient: string;
  password: string;
  confirmPassword: string;
}

export interface PasswordResetResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
}

export interface SignInPayload {
  username: string;
  password: string;
}

export interface SendOtpPayload {
  recipient: string;
}

export interface SendOtpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    recipient: string;
    timeToExpireInSeconds: number;
  };
}

export interface VerifyOtpPayload {
  otp: string;
  recipient: string;
}

export interface VerifyOtpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    status: boolean;
    message: string;
  };
}

export interface UpdateEmailPayload {
  oldEmail: string;
  newEmail: string;
}

export interface UpdateEmailResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
}

export const authApi = {
  async queryBvn(payload: BvnQueryPayload): Promise<BvnQueryResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<BvnQueryResponse>(
      "users/onboard/bvn-query",
      {
        bvn: "00000000000",
        idType: payload.idType,
        country: payload.country,
      }
    );

    return response.data;
  },

  async getOnboardingToken(): Promise<OnboardingTokenResponse> {
    const params = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: "mobile-service",
      client_secret: "secret",
    });

    const response = await axiosInstance.post<OnboardingTokenResponse>(
      "users/oauth2/token",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        skipAuth: true,
      }
    );

    TokenManager.setOnboardingToken(
      response.data.access_token,
      response.data.expires_in
    );

    return response.data;
  },

  async signIn(payload: SignInPayload): Promise<SignInTokenResponse> {
    const params = new URLSearchParams({
      grant_type: "password",
      client_id: "mobile-service",
      client_secret: "secret",
      scope: "profile",
      username: payload.username,
      password: payload.password,
    });

    const response = await axiosInstance.post<SignInTokenResponse>(
      "users/oauth2/token",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        skipAuth: true,
      }
    );

    TokenManager.clearOnboardingToken();
    TokenManager.setAuthTokens({
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
      tokenType: response.data.token_type,
    });

    return response.data;
  },

  async signUp(payload: SignUpPayload): Promise<SignUpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SignUpResponse>(
      "users/base",
      payload
    );

    return response.data;
  },

  async setPassword(payload: SetPasswordPayload): Promise<SetPasswordResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<SetPasswordResponse>(
      "users/base/set-password",
      payload
    );

    return response.data;
  },

  async resetPassword(
    payload: PasswordResetPayload
  ): Promise<PasswordResetResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<PasswordResetResponse>(
      "users/base/password-reset",
      payload
    );

    return response.data;
  },

  async sendSignUpOtp(payload: SendOtpPayload): Promise<SendOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SendOtpResponse>(
      "users/notification/otp",
      {
        otpType: 1,
        recipient: payload.recipient,
        messageMedium: 1,
      }
    );

    return response.data;
  },

  async verifySignUpOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<VerifyOtpResponse>(
      "users/notification/otp/verify",
      {
        otp: parseInt(payload.otp, 10),
        otpType: 1,
        recipient: payload.recipient,
      }
    );

    if (response.data.data.status === false) {
      throw new Error(response.data.data.message);
    }

    return response.data;
  },

  async sendPasswordResetOtp(
    payload: SendOtpPayload
  ): Promise<SendOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SendOtpResponse>(
      "users/notification/otp",
      {
        otpType: 2,
        recipient: payload.recipient,
        messageMedium: 1,
      }
    );

    return response.data;
  },

  async verifyPasswordResetOtp(
    payload: VerifyOtpPayload
  ): Promise<VerifyOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<VerifyOtpResponse>(
      "users/notification/otp/verify",
      {
        otp: parseInt(payload.otp, 10),
        otpType: 2,
        recipient: payload.recipient,
      }
    );

    if (response.data.data.status === false) {
      throw new Error(response.data.data.message);
    }

    return response.data;
  },

  async refreshToken(): Promise<SignInTokenResponse> {
    const refreshToken = TokenManager.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const params = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: "mobile-service",
      client_secret: "secret",
      refresh_token: refreshToken,
    });

    const response = await axiosInstance.post<SignInTokenResponse>(
      "users/oauth2/token",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        skipAuth: true,
      }
    );

    TokenManager.setAuthTokens({
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
      tokenType: response.data.token_type,
    });

    return response.data;
  },

  async updateEmail(payload: UpdateEmailPayload): Promise<UpdateEmailResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<UpdateEmailResponse>(
      "users/base/update-email",
      payload
    );

    return response.data;
  },
};
