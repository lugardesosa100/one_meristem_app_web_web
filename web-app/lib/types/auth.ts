export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  status: number;
  roles?: string[];
}

export interface TokenData {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  tokenType: string;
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

export interface ApiError {
  message: string;
  status?: number;
  error?: string;
  error_description?: string;
  errors?: unknown[];
}

