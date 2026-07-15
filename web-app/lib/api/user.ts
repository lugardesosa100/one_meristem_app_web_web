import { axiosInstance } from "../axios";

export interface UserInstrumentResponse {
  id: number;
  name: string;
  accessed: boolean;
  code: string;
  dataSharingAllowed: boolean;
}

export interface UserOptionResponse {
  id: number;
  name: string;
  accessed: boolean;
}

export interface UserProfile {
  middlewareCustomerId?: string;
  status: number;
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  passwordSet: boolean;
  emailVerified: boolean;
  phoneNumberVerified?: boolean;
  referralCode: string;
  onboardingCompleted: boolean;
  allDataShared: boolean;
  pinSet: boolean;
  interestFreeInvestmentSet: boolean;
  gender?: string;
  dateOfBirth?: string;
  middleName?: string;
  accountType?: number;
  marketingDataSharing?: boolean;
  dataSharing?: boolean;
  aiAndAnalyticsDataSharing?: boolean;
  /** Backend has been inconsistent about which of these three fields carries the avatar URL. */
  avatarUrl?: string;
  avatar?: string;
  image?: string;
}

export interface JointAccountDetail {
  id: number;
  accountId: string;
  customerId: string;
  accountName: string;
}

export interface DependentProfile {
  userId: number;
  customerId: string;
  id: number;
  firstName: string;
  lastName: string;
  middleName?: string;
  gender?: string;
  dateOfBirth?: string;
  accountType?: number;
}

export interface UserProfileData {
  usersDetails: UserProfile;
  userInstrumentResponses: UserInstrumentResponse[];
  userOptionResponses: Record<string, UserOptionResponse[]>;
  jointAccountDetailsResponse: JointAccountDetail[];
  dependents: DependentProfile[];
}

export interface UserProfileResponse {
  timestamp: string;
  status: string;
  message: string;
  data: UserProfileData;
}

export interface AllInstrument {
  id: number;
  name: string;
  code: string;
}

export interface AllInstrumentsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    userInstrumentResponses: AllInstrument[];
  };
}

export interface CreateDependentPayload {
  firstName: string;
  lastName: string;
  middleName?: string;
  dob: string;
  relationship: string;
  nin: string;
}

export interface CreateDependentResponse {
  message: string;
  success: boolean;
}

export interface NextOfKinPayload {
  email: string;
  fullName: string;
  phoneNumber: string;
  nextOfKins: string;
  relationship?: string;
}

export interface NextOfKinData {
  fullName: string;
  email: string;
  phoneNumber: string;
  relationship: string;
}

export interface NextOfKinResponse {
  timestamp: string;
  status: string;
  message: string;
  data: NextOfKinData;
}

/* ── Profile Picture (Preset Avatars + Custom Photo) ── */

export interface Avatar {
  fileKey: string;
  signedUrl: string;
  fileType?: number;
}

export interface GetAvatarsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: Avatar[];
}

export interface UpdateProfilePicturePayload {
  imageKey: string;
  imageType: "AVATAR" | "PROFILE_PICTURE";
  contentType?: string;
}

export interface UpdateProfilePictureResponse {
  timestamp: string;
  status: string;
  message: string;
  data?: {
    message?: string;
    success?: boolean;
  };
}

export const userApi = {
  async getProfile(): Promise<UserProfileResponse> {
    const response = await axiosInstance.get<UserProfileResponse>("users/base");
    return response.data;
  },

  async getAllInstruments(): Promise<AllInstrumentsResponse> {
    const response = await axiosInstance.get<AllInstrumentsResponse>("users/base/all-instruments");
    return response.data;
  },

  async getNextOfKin(): Promise<NextOfKinResponse> {
    const response = await axiosInstance.get<NextOfKinResponse>("users/base/next-of-kin");
    return response.data;
  },

  async createNextOfKin(payload: NextOfKinPayload): Promise<NextOfKinResponse> {
    const response = await axiosInstance.post<NextOfKinResponse>("users/base/next-of-kin", payload);
    return response.data;
  },

  async createDependent(
    payload: CreateDependentPayload,
    customerId?: string
  ): Promise<CreateDependentResponse> {
    const response = await axiosInstance.post<CreateDependentResponse>(
      "users/base/minor",
      payload,
      {
        headers: customerId ? { "X-MERISTEM-CUSTOMER-ID": customerId } : {},
      }
    );
    return response.data;
  },

  async getAvatars(): Promise<GetAvatarsResponse> {
    const response = await axiosInstance.get<GetAvatarsResponse>("users/base/avatars");
    return response.data;
  },

  async updateProfilePicture(payload: UpdateProfilePicturePayload): Promise<UpdateProfilePictureResponse> {
    const response = await axiosInstance.put<UpdateProfilePictureResponse>("users/base/image", payload);
    return response.data;
  },
};
