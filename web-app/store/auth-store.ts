import { create } from "zustand";
import { persist } from "zustand/middleware";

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
  dependentCount?: number;
  middlewareCustomerId?: string;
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

export type PasswordFlowType = "signup" | "forgot-password" | "joint-account" | "secondary-joint-account" | "existing-customer" | null;

export interface SmileIdData {
  firstName: string;
  middleName?: string;
  lastName: string;
  phoneNumber: string;
  email: string;
}

export interface JointHolderData {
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
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isOnboarding: boolean;
  tempEmail: string | null;
  tempPhone: string | null;
  tempBvn: string | null;
  tempSubsidiaryId: string | null;
  passwordFlowType: PasswordFlowType;
  smileIdData: SmileIdData | null;
  secondarySmileIdData: SmileIdData | null;
  smileIdCompleted: boolean;
  jointHolderType: "primary" | "secondary" | null;
  jointPrimaryData: JointHolderData | null;
  jointSecondaryData: JointHolderData | null;
  setUser: (user: User | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setOnboarding: (isOnboarding: boolean) => void;
  setTempEmail: (email: string | null) => void;
  setTempPhone: (phone: string | null) => void;
  setTempBvn: (bvn: string | null) => void;
  setTempSubsidiaryId: (id: string | null) => void;
  setPasswordFlowType: (flowType: PasswordFlowType) => void;
  setSmileIdData: (data: SmileIdData | null) => void;
  setSecondarySmileIdData: (data: SmileIdData | null) => void;
  setSmileIdCompleted: (completed: boolean) => void;
  setJointHolderType: (type: "primary" | "secondary" | null) => void;
  setJointPrimaryData: (data: JointHolderData | null) => void;
  setJointSecondaryData: (data: JointHolderData | null) => void;
  clearPasswordFlow: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isOnboarding: false,
      tempEmail: null,
      tempPhone: null,
      tempBvn: null,
      tempSubsidiaryId: null,
      passwordFlowType: null,
      smileIdData: null,
      secondarySmileIdData: null,
      smileIdCompleted: false,
      jointHolderType: null,
      jointPrimaryData: null,
      jointSecondaryData: null,
      setUser: (user) => set({ user }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setOnboarding: (isOnboarding) => set({ isOnboarding }),
      setTempEmail: (tempEmail) => set({ tempEmail }),
      setTempPhone: (tempPhone) => set({ tempPhone }),
      setTempBvn: (tempBvn) => set({ tempBvn }),
      setTempSubsidiaryId: (tempSubsidiaryId) => set({ tempSubsidiaryId }),
      setPasswordFlowType: (passwordFlowType) => set({ passwordFlowType }),
      setSmileIdData: (smileIdData) => set({ smileIdData }),
      setSecondarySmileIdData: (secondarySmileIdData) => set({ secondarySmileIdData }),
      setSmileIdCompleted: (smileIdCompleted) => set({ smileIdCompleted }),
      setJointHolderType: (jointHolderType) => set({ jointHolderType }),
      setJointPrimaryData: (jointPrimaryData) => set({ jointPrimaryData }),
      setJointSecondaryData: (jointSecondaryData) => set({ jointSecondaryData }),
      clearPasswordFlow: () => set({ tempEmail: null, tempPhone: null, tempBvn: null, tempSubsidiaryId: null, passwordFlowType: null, smileIdData: null, secondarySmileIdData: null, smileIdCompleted: false, jointHolderType: null, jointPrimaryData: null, jointSecondaryData: null }),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          isOnboarding: false,
          tempEmail: null,
          tempPhone: null,
          tempBvn: null,
          tempSubsidiaryId: null,
          passwordFlowType: null,
          smileIdData: null,
          secondarySmileIdData: null,
          smileIdCompleted: false,
          jointHolderType: null,
          jointPrimaryData: null,
          jointSecondaryData: null,
        }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        tempEmail: state.tempEmail,
        tempPhone: state.tempPhone,
        tempBvn: state.tempBvn,
        tempSubsidiaryId: state.tempSubsidiaryId,
        passwordFlowType: state.passwordFlowType,
        smileIdData: state.smileIdData,
        secondarySmileIdData: state.secondarySmileIdData,
        smileIdCompleted: state.smileIdCompleted,
        jointHolderType: state.jointHolderType,
        jointPrimaryData: state.jointPrimaryData,
        jointSecondaryData: state.jointSecondaryData,
      }),
    }
  )
);
