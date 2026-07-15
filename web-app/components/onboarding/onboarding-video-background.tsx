"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function OnboardingVideoBackground() {
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isReady && !hasError) {
      root.setAttribute("data-onboarding-video-ready", "true");
    } else {
      root.setAttribute("data-onboarding-video-ready", "false");
    }

    return () => {
      root.removeAttribute("data-onboarding-video-ready");
    };
  }, [isReady, hasError]);

  return (
    <>
      <Image
        src="/images/flower-background.png"
        alt=""
        fill
        priority
        className="absolute inset-0 z-0 object-cover"
      />

      {/* <video
        className={`absolute inset-0 z-0 h-full w-full object-cover transition-opacity duration-500 ${
          isReady && !hasError ? "opacity-100" : "opacity-0"
        }`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/images/flower-background.png"
        onLoadedData={() => setIsReady(true)}
        onError={() => {
          setHasError(true);
          setIsReady(false);
        }}
        aria-hidden="true"
      >
        <source src="/videos/landing-page-video-new.mp4" type="video/mp4" />
      </video> */}
    </>
  );
}
