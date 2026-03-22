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
  userInstrumentResponses: UserInstrumentResponse[];
  allDataShared: boolean;
  userOptionResponses: Record<string, UserOptionResponse[]>;
  pinSet: boolean;
  interestFreeInvestmentSet: boolean;
}

export interface UserProfileResponse {
  timestamp: string;
  status: string;
  message: string;
  data: UserProfile;
}

export const userApi = {
  async getProfile(): Promise<UserProfileResponse> {
    const response = await axiosInstance.get<UserProfileResponse>("users/base");
    return response.data;
  },
};
