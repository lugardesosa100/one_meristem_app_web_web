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

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isOnboarding: boolean;
  tempEmail: string | null;
  tempPhone: string | null;
  tempBvn: string | null;
  passwordFlowType: PasswordFlowType;
  setUser: (user: User | null) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setOnboarding: (isOnboarding: boolean) => void;
  setTempEmail: (email: string | null) => void;
  setTempPhone: (phone: string | null) => void;
  setTempBvn: (bvn: string | null) => void;
  setPasswordFlowType: (flowType: PasswordFlowType) => void;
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
      passwordFlowType: null,
      setUser: (user) => set({ user }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setOnboarding: (isOnboarding) => set({ isOnboarding }),
      setTempEmail: (tempEmail) => set({ tempEmail }),
      setTempPhone: (tempPhone) => set({ tempPhone }),
      setTempBvn: (tempBvn) => set({ tempBvn }),
      setPasswordFlowType: (passwordFlowType) => set({ passwordFlowType }),
      clearPasswordFlow: () => set({ tempEmail: null, tempPhone: null, tempBvn: null, passwordFlowType: null }),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          isOnboarding: false,
          tempEmail: null,
          tempPhone: null,
          tempBvn: null,
          passwordFlowType: null,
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
        passwordFlowType: state.passwordFlowType,
      }),
    }
  )
);
