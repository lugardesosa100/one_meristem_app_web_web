"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useOnboardProduct } from "@/hooks/use-auth";
import { USER_QUERY_KEY, useAllInstruments } from "@/hooks/use-user";
import { useAuthStore } from "@/store";

const SUBSIDIARY_CODE_MAP: Record<string, string> = {
  "/msbl": "MSBL",
  "/mwml": "MWML",
  "/trustees": "MTL",
  "/mrpsl": "MRPSL",
};

export function useSubsidiarySwitcher() {
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [targetHref, setTargetHref] = useState("");
  const { mutate: onboardProduct } = useOnboardProduct();
  const queryClient = useQueryClient();
  const { data: allInstrumentsData } = useAllInstruments();
  const { user } = useAuthStore();

  function isAccessed(href: string): boolean {
    const code = SUBSIDIARY_CODE_MAP[href];
    if (!code) return false;
    return user?.userInstruments?.some((i) => i.code === code) ?? false;
  }

  function requestSwitch(href: string) {
    if (href === "#") return;
    setTargetHref(href);
    setPinModalOpen(true);
  }

  function handlePinSuccess() {
    if (isAccessed(targetHref)) {
      window.location.href = targetHref;
      return;
    }

    // MRPSL skips the info modal — its intro modal is on the /mrpsl services page
    if (targetHref === "/mrpsl") {
      const code = SUBSIDIARY_CODE_MAP[targetHref];
      const subsidiaryId = allInstrumentsData?.data?.userInstrumentResponses
        ?.find((i) => i.code === code)
        ?.id?.toString();
      if (subsidiaryId) {
        onboardProduct(subsidiaryId, {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
            window.location.href = targetHref;
          },
          onError: () => {
            window.location.href = targetHref;
          },
        });
      } else {
        window.location.href = targetHref;
      }
      return;
    }

    const code = SUBSIDIARY_CODE_MAP[targetHref];
    const subsidiaryId = allInstrumentsData?.data?.userInstrumentResponses
      ?.find((i) => i.code === code)
      ?.id?.toString();
    if (subsidiaryId) {
      onboardProduct(subsidiaryId, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
          setInfoModalOpen(true);
        },
        onError: () => {
          setInfoModalOpen(true);
        },
      });
    } else {
      setInfoModalOpen(true);
    }
  }

  return {
    pinModalOpen,
    setPinModalOpen,
    infoModalOpen,
    setInfoModalOpen,
    targetHref,
    requestSwitch,
    handlePinSuccess,
  };
}
