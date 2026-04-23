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

export const userApi = {
  async getProfile(): Promise<UserProfileResponse> {
    const response = await axiosInstance.get<UserProfileResponse>("users/base");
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
};
