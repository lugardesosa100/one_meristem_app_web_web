import { axiosInstance } from "../axios";
import { MessageMedium, OtpType, PasswordSetType, VerificationType, VerificationStatus } from "../enums";
import { TokenManager } from "../token-manager";
import { getDeviceName } from "../utils";

export interface BvnQueryPayload {
  idNumber: string;
  idType: "BVN";
  country: "NG";
}

export interface BvnQueryResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    firstName: string;
    middleName?: string;
    lastName: string;
    /** Not returned for joint-secondary id-query lookups; the user enters these on the form. */
    phoneNumber?: string;
    email?: string;
    emailVerified?: boolean;
    passwordSet?: boolean;
    /** UUID process key for this holder; required as `secondary.key` on joint account creation. */
    key: string;
  };
}

export interface OnboardingTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface OnboardingRequirement {
  requirementName: string;
  completed: boolean;
  requirementStage?: number;
  mandatory: boolean;
  displayName: string;
  type?: number;
  status?: VerificationStatus;
}

export interface GetOnboardingDetailsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: OnboardingRequirement[];
}

export interface ValidateNinPayload {
  idNumber: string;
  idType: "NIN_V2";
  country: "NG";
  subId: string;
}

export interface ValidateNinResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message?: string;
    success?: boolean;
  };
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
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phoneNumber: string;
  sourceOfIncome: string;
  occupation: string;
  employerName: string;
  referralCode?: string;
  dataSharing?: boolean;
  marketingDataSharing?: boolean;
  aiAndAnalyticsDataSharing?: boolean;
  signUpSubsidiary?: string[];
  key?: string;
}

export interface SignUpResponse {
  message: string;
  success: boolean;
}

export interface EmailOrPhoneExistPayload {
  email: string;
  phoneNumber: string;
  bvn: string;
  accountType: "INDIVIDUAL" | "JOINT";
}

export interface EmailOrPhoneExistData {
  emailExist: boolean;
  phoneNumberExist: boolean;
  bvnExist: boolean;
}

export interface EmailOrPhoneExistResponse {
  timestamp: string;
  status: string;
  message: string;
  data: EmailOrPhoneExistData;
  metadata: unknown;
}

export interface SetPasswordPayload {
  email: string;
  password: string;
  confirmPassword: string;
  passwordSetType: PasswordSetType;
  subsidiaryId?: string;
  key?: string;
  dataSharing?: boolean;
  marketingDataSharing?: boolean;
  aiAndAnalyticsDataSharing?: boolean;
  signUpSubsidiary?: string[];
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

export interface UpdatePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export interface UpdatePasswordResponse {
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
  loginType?: "INDIVIDUAL" | "JOINT";
}

export interface SendOtpPayload {
  recipient: string;
  otpType: OtpType;
  messageMedium?: MessageMedium;
  timezone?: string;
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
  otpType: OtpType;
  messageMedium: MessageMedium;
  key?: string;
}

export interface VerifyOtpResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    success: boolean;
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

export interface UpdatePhonePayload {
  phoneNumber: string;
}

export interface UpdatePhoneResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    status: boolean;
    message: string;
  };
}

export interface JointAccountHolderPayload {
  bvn: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  sourceOfIncome: string;
  occupation: string;
  employerName: string;
  referralCode?: string;
  key?: string;
}

export interface JointAccountPrimaryPayload extends JointAccountHolderPayload {
  dataSharing?: boolean;
  marketingDataSharing?: boolean;
  aiAndAnalyticsDataSharing?: boolean;
  signUpSubsidiary?: string[];
}

export interface JointAccountPayload {
  mandateType: string;
  primary: JointAccountPrimaryPayload;
  secondary: JointAccountHolderPayload;
}

export interface JointAccountResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
}

export interface CreatePinPayload {
  newPin: string;
  oldPin: string;
  isNew: 0 | 1;
}

export interface CreatePinResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    status: boolean;
    message: string;
  };
  metadata: Record<string, unknown>;
}

export interface VerifyPinPayload {
  pin: string;
  userId: number;
}

export interface VerifyPinResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
  metadata: Record<string, unknown>;
}

export interface ExistingCustomerPayload {
  idNumber: string;
  subsidiaryId: string;
}

export interface ExistingCustomerResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    /** UUID query process key; required as `key` on the subsequent onboard/smile-id/web call. */
    message: string;
    success: boolean;
  };
}

export interface ExistingSubsidiary {
  id: number;
  name: string;
  code: string;
}

export interface ExistingSubsidiaryResponse {
  timestamp: string;
  status: string;
  message: string;
  data: ExistingSubsidiary[];
  metadata: Record<string, unknown>;
}

export interface DropdownOption {
  id: number;
  name: string;
}

export interface SourceOfIncomeResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    sourceOfIncome: DropdownOption[];
  };
  metadata: Record<string, unknown>;
}

export interface OccupationsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    occupations: DropdownOption[];
  };
  metadata: Record<string, unknown>;
}

export interface Country {
  id: number;
  name: string;
  codeShort: string;
  codeLong: string;
  nationality: string;
}

export interface CountriesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: Country[];
  metadata: Record<string, unknown>;
}

export interface StatesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: DropdownOption[];
  metadata: Record<string, unknown>;
}

export interface AddressVerificationPayload {
  zipOrPostalCode?: string;
  liveInNigeria: boolean;
  fileKey: string;
  fileType: "IMAGE" | "AVATAR" | "PROFILE_PICTURE" | "DOCUMENT" | "ID_DETAILS";
  contentType: string;
  houseAddress: string;
  city: string;
  state: string;
  landmark: string;
  countryId: number;
  utilityBillType: string;
}

export interface AddressVerificationResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    status: boolean;
    message: string;
  };
  metadata: Record<string, unknown>;
}

export interface SmileIdWebTokenPayload {
  idNumber: string;
  idType: "BVN" | "NIN";
  verificationType: string;
  existingUser?: boolean;
  secondary?: boolean;
  /** Query process key from query-existing; required when existingUser is true. */
  key?: string;
}

export interface SmileIdSelfieTokenPayload {
  smileProduct: "SMARTSELFIE" | "AUTHENTICATION";
  email: string;
}


export interface SmileIdWebTokenResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    token: string;
    userId: string;
    jobId: string;
    status: boolean;
    /** UUID onboarding process key; required as `key` on subsequent create-user, verify-email, and set-password calls. */
    message: string;
  };
  metadata: Record<string, unknown>;
}

export interface SmileIDKycPayload {
  verificationType: VerificationType;
  bvn: string;
  // investmentRequirementId: number;
  secondary?: boolean;
  existingUser?: boolean;
  images: { image: string; imageTypeId: number }[];
  partnerParams: {
    jobType: number;
    sandboxResult: "0" | "1";
  };
}

export interface SmileIDKycResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
}

export interface SmileIdWebSocketData {
  message: string;
  status: boolean;
  response: {
    firstName: string;
    middleName?: string;
    lastName: string;
    phoneNumber: string;
    email: string;
  };
}

export interface UnlockVerificationPayload {
  statusType: "OTP" | "MERITOKEN" | "BIOMETRIC" | "PIN";
  smartSelfieRequest: {
    email: string;
    images: { image: string; imageTypeId: number }[];
    sandboxResult: string;
  };
}

export interface UnlockVerificationResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
  metadata: Record<string, unknown>;
}

export interface DataSharingPayload {
  userEmail: string;
  dataSharing: boolean;
  marketingDataSharing: boolean;
  aiAndAnalyticsDataSharing: boolean;
}

export interface DataSharingResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message: string;
    success: boolean;
  };
  metadata: Record<string, unknown>;
}

export interface OnboardProductResponse {
  message: string;
  success: boolean;
}

export const authApi = {
  async getOnboardingDetails(subsidiaryId: string): Promise<GetOnboardingDetailsResponse> {
    const response = await axiosInstance.get<GetOnboardingDetailsResponse>("users/onboard", {
      headers: { "X-MERISTEM-SUBSIDIARY-ID": subsidiaryId },
    });
    return response.data;
  },

  async validateNin(payload: ValidateNinPayload, subsidiaryId: string): Promise<ValidateNinResponse> {
    const response = await axiosInstance.post<ValidateNinResponse>(
      "users/onboard/validate-nin",
      payload,
      { headers: { "X-MERISTEM-SUBSIDIARY-ID": subsidiaryId } }
    );
    return response.data;
  },

  async queryBvn(payload: BvnQueryPayload): Promise<BvnQueryResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<BvnQueryResponse>(
      "users/onboard/id-query",
      payload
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
      login_type: payload.loginType || "INDIVIDUAL",
    });

    const response = await axiosInstance.post<SignInTokenResponse>(
      "users/oauth2/token",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "X-MERISTEM-DEVICE-NAME": getDeviceName(),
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

  async checkEmailOrPhoneExist(payload: EmailOrPhoneExistPayload): Promise<EmailOrPhoneExistResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<EmailOrPhoneExistResponse>(
      "users/base/email-or-phone-exist",
      payload
    );

    return response.data;
  },

  async signUp(payload: SignUpPayload): Promise<SignUpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SignUpResponse>(
      "users/base/individual",
      payload
    );

    return response.data;
  },

  async setPassword(payload: SetPasswordPayload): Promise<SetPasswordResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const { subsidiaryId, ...body } = payload;
    const response = await axiosInstance.put<SetPasswordResponse>(
      "users/base/set-password",
      body,
      subsidiaryId
        ? {
            headers: {
              "X-MERISTEM-SUBSIDIARY-ID": subsidiaryId,
            },
          }
        : undefined
    );

    return response.data;
  },

  async updatePassword(payload: UpdatePasswordPayload): Promise<UpdatePasswordResponse> {
    const response = await axiosInstance.put<UpdatePasswordResponse>(
      "users/base/password-update",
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

  async sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const timezone =
      payload.timezone ??
      (typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : "Africa/Lagos");

    const response = await axiosInstance.post<SendOtpResponse>(
      "users/notification/otp",
      {
        otpType: payload.otpType,
        recipient: payload.recipient,
        messageMedium: payload.messageMedium ?? MessageMedium.EMAIL,
        timezone,
      }
    );

    return response.data;
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<VerifyOtpResponse>(
      "users/notification/otp/verify",
      {
        otp: parseInt(payload.otp, 10),
        otpType: payload.otpType,
        recipient: payload.recipient,
        messageMedium: payload.messageMedium,
      }
    );

    if (response.data.data.success === false) {
      throw new Error(response.data.data.message);
    }

    return response.data;
  },

  async verifyEmail(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const body: Record<string, unknown> = {
      otp: parseInt(payload.otp, 10),
      otpType: payload.otpType,
      recipient: payload.recipient,
      messageMedium: payload.messageMedium,
    };

    if (payload.key) {
      body.key = payload.key;
    }

    const response = await axiosInstance.put<VerifyOtpResponse>(
      "users/base/verify-email",
      body
    );

    if (response.data.data.success === false) {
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

  async updatePhone(payload: UpdatePhonePayload): Promise<UpdatePhoneResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<UpdatePhoneResponse>(
      "users/base/phone-number",
      payload
    );

    return response.data;
  },

  async getSourceOfIncome(): Promise<SourceOfIncomeResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.get<SourceOfIncomeResponse>(
      "users/onboard/source_of_income"
    );

    return response.data;
  },

  async getOccupations(): Promise<OccupationsResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.get<OccupationsResponse>(
      "users/onboard/occupations"
    );

    return response.data;
  },

  async createPin(payload: CreatePinPayload): Promise<CreatePinResponse> {
    const response = await axiosInstance.put<CreatePinResponse>(
      "users/base/pin-update",
      payload
    );

    return response.data;
  },

  async createJointAccount(payload: JointAccountPayload): Promise<JointAccountResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<JointAccountResponse>(
      "users/base/joint",
      payload
    );

    return response.data;
  },

  async queryExistingUser(payload: ExistingCustomerPayload): Promise<ExistingCustomerResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const { subsidiaryId, ...body } = payload;
    const response = await axiosInstance.post<ExistingCustomerResponse>(
      "users/base/query-existing",
      body,
      {
        headers: {
          "X-MERISTEM-SUBSIDIARY-ID": subsidiaryId,
        },
      }
    );

    return response.data;
  },

  async getExistingSubsidiary(): Promise<ExistingSubsidiaryResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.get<ExistingSubsidiaryResponse>(
      "users/base/existing-subsidiary"
    );

    return response.data;
  },

  async verifyPin(payload: VerifyPinPayload): Promise<VerifyPinResponse> {
    const response = await axiosInstance.put<VerifyPinResponse>(
      "users/base/verify-pin",
      payload
    );

    return response.data;
  },

  async submitSmileIDKyc(payload: SmileIDKycPayload): Promise<SmileIDKycResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SmileIDKycResponse>(
      "users/onboard/smile-id/web",
      payload,
      {
        headers: {
          "X-MERISTEM-SUBSIDIARY-ID": "1",
        },
      }
    );

    return response.data;
  },

  async getSmileIdWebToken(
    payload: SmileIdWebTokenPayload,
    subsidiaryId: string = "1",
  ): Promise<SmileIdWebTokenResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SmileIdWebTokenResponse>(
      "users/onboard/smile-id/web",
      payload,
      {
        headers: {
          "X-MERISTEM-SUBSIDIARY-ID": subsidiaryId,
        },
      }
    );

    return response.data;
  },

  /**
   * DEV ONLY: Simulate SmileID callback to trigger websocket response.
   * In production, the SmileID callback is sent directly by SmileID servers.
   */
  async simulateSmileIdCallback(params: {
    jobId: string;
    bvn: string;
    email: string;
  }): Promise<void> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    await axiosInstance.post("users/callback/smile-id", {
      Actions: {
        Return_Personal_Info: "Returned",
        Verify_ID_Number: "Verified",
      },
      Country: "NG",
      DOB: "2000-09-20",
      Email: params.email,
      FirstName: "Test",
      FullData: {},
      FullName: "Test User",
      Gender: "MALE",
      IDNumber: params.bvn,
      IDNumberPreviouslyRegistered: false,
      IDType: "BVN",
      ImageLinks: {
        id_photo_image: "https://signed-url-to-image-file",
        selfie_image: "https://signed-url-to-image-file",
      },
      IsAlive: true,
      LastName: "User",
      Nationality: "Nigeria",
      OtherNames: "Dev",
      PartnerParams: {
        job_id: params.jobId,
        user_id: params.email,
        job_type: 1,
      },
      PhoneNumber: "",
      Photo: "",
      ResultCode: "1012",
      ResultText: "ID Number Validated",
      SmileJobID: "00000164",
      signature: "I7GlgqXt9qBz5FOQDEPWg9XttAtLGrUX2/Lq96HMEbw=",
      timestamp: "2026-02-09T09:08:24.277Z",
    });
  },

  async shareAllData(payload: DataSharingPayload): Promise<DataSharingResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<DataSharingResponse>(
      "users/base/share-all-data",
      payload
    );

    return response.data;
  },

  async getSecondaryUserDetails(payload: { email: string; key: string }): Promise<{ message: string; success: boolean }> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.request<{ data: { message: string; success: boolean } }>({
      method: "POST",
      url: "users/base/sec-details",
      data: payload,
      headers: { "Content-Type": "application/json" },
    });

    return response.data.data;
  },

  async onboardProduct(subsidiaryId: string): Promise<OnboardProductResponse> {
    const response = await axiosInstance.post<{ data: OnboardProductResponse }>(
      "users/base/onboard-product",
      undefined,
      {
        headers: {
          "X-MERISTEM-SUBSIDIARY-ID": subsidiaryId,
        },
      }
    );

    return response.data.data;
  },

  async getCountries(): Promise<CountriesResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.get<CountriesResponse>(
      "users/onboard/countries"
    );

    return response.data;
  },

  async getStates(countryId: number): Promise<StatesResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.get<StatesResponse>(
      "users/onboard/states",
      { params: { countryId } }
    );

    return response.data;
  },

  async submitAddress(payload: AddressVerificationPayload): Promise<AddressVerificationResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<AddressVerificationResponse>(
      "users/onboard/submit-address",
      payload
    );

    return response.data;
  },

  async getSmileIdSelfieToken(payload: SmileIdSelfieTokenPayload): Promise<SmileIdWebTokenResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.post<SmileIdWebTokenResponse>(
      "users/onboard/smile-id/token",
      payload,
      {
        headers: { "X-MERISTEM-SUBSIDIARY-ID": "1" },
      }
    );

    return response.data;
  },

  async unlockVerificationProcess(payload: UnlockVerificationPayload): Promise<UnlockVerificationResponse> {
    const hasToken = TokenManager.getOnboardingToken();
    if (!hasToken || TokenManager.isTokenExpired()) {
      await authApi.getOnboardingToken();
    }

    const response = await axiosInstance.put<UnlockVerificationResponse>(
      "users/base/unlock-verification-process",
      payload
    );

    return response.data;
  },
};
