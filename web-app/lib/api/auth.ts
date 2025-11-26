import { axiosInstance } from "../axios";
import { TokenManager } from "../token-manager";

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

export const authApi = {
  async getOnboardingToken(): Promise<OnboardingTokenResponse> {
    const response = await axiosInstance.post<OnboardingTokenResponse>(
      "users/oauth2/token",
      {
        grant_type: "client_credentials",
        client_id: "mobile-service",
        client_secret: "secret",
      }
    );

    TokenManager.setOnboardingToken(
      response.data.access_token,
      response.data.expires_in
    );

    return response.data;
  },

  async signIn(payload: SignInPayload): Promise<SignInTokenResponse> {
    const response = await axiosInstance.post<SignInTokenResponse>(
      "users/oauth2/token",
      {
        grant_type: "password",
        client_id: "mobile-service",
        client_secret: "secret",
        scope: "profile",
        username: payload.username,
        password: payload.password,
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

    const response = await axiosInstance.put<VerifyOtpResponse>(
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

  async refreshToken(): Promise<SignInTokenResponse> {
    const refreshToken = TokenManager.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await axiosInstance.post<SignInTokenResponse>(
      "users/oauth2/token",
      {
        grant_type: "refresh_token",
        client_id: "mobile-service",
        client_secret: "secret",
        refresh_token: refreshToken,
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
};
