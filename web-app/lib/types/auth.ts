export interface UserInstrument {
  id: number;
  name: string;
  accessed: boolean;
  code: string;
  dataSharingAllowed: boolean;
}

export interface UserOption {
  id: number;
  name: string;
  accessed: boolean;
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  status: number;
  roles?: string[];
  referralCode?: string;
  passwordSet?: boolean;
  emailVerified?: boolean;
  onboardingCompleted?: boolean;
  pinSet?: boolean;
  interestFreeInvestmentSet?: boolean;
  allDataShared?: boolean;
  userInstruments?: UserInstrument[];
  userOptions?: Record<string, UserOption[]>;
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

export interface BvnQueryErrorResponse {
  date: string;
  message: string;
  description: string;
  errors: string[];
}
