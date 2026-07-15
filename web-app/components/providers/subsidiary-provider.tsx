"use client";

import { getSubsidiaryConfig } from "@/lib/config/subsidiaries";
import { SubsidiaryConfig, SubsidiaryId } from "@/lib/types/subsidiary";
import { createContext, useContext, ReactNode, useMemo } from "react";

interface SubsidiaryContextValue {
  subsidiary: SubsidiaryConfig;
  subsidiaryId: SubsidiaryId;
}

const SubsidiaryContext = createContext<SubsidiaryContextValue | null>(null);

export function useSubsidiary() {
  const context = useContext(SubsidiaryContext);
  if (!context) {
    throw new Error("useSubsidiary must be used within a SubsidiaryProvider");
  }
  return context;
}

interface SubsidiaryProviderProps {
  subsidiaryId: SubsidiaryId;
  children: ReactNode;
}

export function SubsidiaryProvider({
  subsidiaryId,
  children,
}: SubsidiaryProviderProps) {
  const subsidiary = useMemo(
    () => getSubsidiaryConfig(subsidiaryId),
    [subsidiaryId]
  );

  const value = useMemo(
    () => ({
      subsidiary,
      subsidiaryId,
    }),
    [subsidiary, subsidiaryId]
  );

  return (
    <SubsidiaryContext.Provider value={value}>
      <div
        style={
          {
            "--subsidiary-primary": subsidiary.colors.primary,
            "--subsidiary-primary-dark": subsidiary.colors.primaryDark,
            "--subsidiary-accent": subsidiary.colors.accent,
            "--subsidiary-accent-dark": subsidiary.colors.accentDark,
            "--subsidiary-50": subsidiary.colors[50],
            "--subsidiary-100": subsidiary.colors[100],
            "--subsidiary-200": subsidiary.colors[200],
            "--subsidiary-300": subsidiary.colors[300],
            "--subsidiary-400": subsidiary.colors[400],
            "--subsidiary-500": subsidiary.colors[500],
            "--subsidiary-600": subsidiary.colors[600],
            "--subsidiary-700": subsidiary.colors[700],
            "--subsidiary-800": subsidiary.colors[800],
            "--subsidiary-general-grey-50": subsidiary.colors.generalColor?.grey[50],
            "--subsidiary-general-grey-100": subsidiary.colors.generalColor?.grey[100],
            "--subsidiary-general-grey-200": subsidiary.colors.generalColor?.grey[200],
            "--subsidiary-general-grey-300": subsidiary.colors.generalColor?.grey[300],
            "--subsidiary-general-grey-400": subsidiary.colors.generalColor?.grey[400],
            "--subsidiary-general-grey-500": subsidiary.colors.generalColor?.grey[500],
            "--subsidiary-general-grey-600": subsidiary.colors.generalColor?.grey[600],
            "--subsidiary-general-grey-700": subsidiary.colors.generalColor?.grey[700],
            "--subsidiary-general-grey-800": subsidiary.colors.generalColor?.grey[800],
            "--subsidiary-general-green-50": subsidiary.colors.generalColor?.green[50],
            "--subsidiary-general-green-100": subsidiary.colors.generalColor?.green[100],
            "--subsidiary-general-green-200": subsidiary.colors.generalColor?.green[200],
            "--subsidiary-general-green-300": subsidiary.colors.generalColor?.green[300],
            "--subsidiary-general-green-400": subsidiary.colors.generalColor?.green[400],
            "--subsidiary-general-green-500": subsidiary.colors.generalColor?.green[500],
            "--subsidiary-general-green-600": subsidiary.colors.generalColor?.green[600],
            "--subsidiary-general-green-700": subsidiary.colors.generalColor?.green[700],
            "--subsidiary-general-green-800": subsidiary.colors.generalColor?.green[800],
            "--subsidiary-background": subsidiary.colors.background,
            "--subsidiary-background-dark": subsidiary.colors.backgroundDark,
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </SubsidiaryContext.Provider>
  );
}
