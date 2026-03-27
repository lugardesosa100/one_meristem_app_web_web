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

export interface UserProfileData {
  usersDetails: UserProfile;
  userInstrumentResponses: UserInstrumentResponse[];
  userOptionResponses: Record<string, UserOptionResponse[]>;
  jointAccountDetailsResponse: JointAccountDetail[];
  dependents: unknown[];
}

export interface UserProfileResponse {
  timestamp: string;
  status: string;
  message: string;
  data: UserProfileData;
}

export const userApi = {
  async getProfile(): Promise<UserProfileResponse> {
    const response = await axiosInstance.get<UserProfileResponse>("users/base");
    return response.data;
  },
};
