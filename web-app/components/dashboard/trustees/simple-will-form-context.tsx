"use client";

import { createContext, useContext, useState, ReactNode } from "react";

const STEPS = [
  { id: "personal", label: "Personal Information" },
  { id: "beneficiary", label: "Beneficiary" },
  { id: "executor", label: "Will Executor" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

interface SimpleWillFormContextValue {
  currentStep: StepId;
  setCurrentStep: (step: StepId) => void;
  currentStepIndex: number;
  STEPS: typeof STEPS;
}

const SimpleWillFormContext = createContext<
  SimpleWillFormContextValue | undefined
>(undefined);

export function useSimpleWillFormContext() {
  const context = useContext(SimpleWillFormContext);
  if (!context) {
    throw new Error(
      "useSimpleWillFormContext must be used within SimpleWillFormProvider"
    );
  }
  return context;
}

interface SimpleWillFormProviderProps {
  children: ReactNode;
}

export function SimpleWillFormProvider({
  children,
}: SimpleWillFormProviderProps) {
  const [currentStep, setCurrentStep] = useState<StepId>("personal");
  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <SimpleWillFormContext.Provider
      value={{ currentStep, setCurrentStep, currentStepIndex, STEPS }}
    >
      {children}
    </SimpleWillFormContext.Provider>
  );
}
