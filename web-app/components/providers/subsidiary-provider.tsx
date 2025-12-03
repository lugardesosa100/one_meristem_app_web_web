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
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </SubsidiaryContext.Provider>
  );
}

