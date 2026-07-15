"use client";

import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";

const COOKIE_CONSENT_KEY = "cookie_consent";

interface CookieCategory {
  id: string;
  label: string;
  description: string;
  alwaysActive?: boolean;
  defaultEnabled?: boolean;
}

const COOKIE_CATEGORIES: CookieCategory[] = [
  {
    id: "necessary",
    label: "Stricly necessary cookies",
    description:
      "We're not talking about the crunchy, tasty kind. These cookies help us keep our website safe, give you a better experience, and show more relevant content.",
    alwaysActive: true,
  },
  {
    id: "analytics",
    label: "Analytics cookies",
    description:
      "These cookies help us understand how visitors interact with our website, helping us improve site performance and user experience.",
    defaultEnabled: true,
  },
  {
    id: "functional",
    label: "Functional cookies",
    description:
      "Functional cookies enable enhanced features and personalisation, such as remembering your preferences and settings.",
    defaultEnabled: true,
  },
  {
    id: "security",
    label: "Security Cookies",
    description:
      "Security cookies help protect your account and personal data by detecting unusual activity and preventing unauthorised access.",
    defaultEnabled: false,
  },
  {
    id: "marketing",
    label: "Advertising/ Marketing cookies",
    description:
      "These cookies are used to deliver relevant ads and measure the effectiveness of advertising campaigns across platforms.",
    defaultEnabled: false,
  },
];

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  functional: boolean;
  security: boolean;
  marketing: boolean;
}

function getStoredPreferences(): CookiePreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (stored) return JSON.parse(stored) as CookiePreferences;
  } catch {
    // ignore
  }
  return null;
}

function storePreferences(prefs: CookiePreferences) {
  if (typeof window === "undefined") return;
  localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(prefs));
}

interface CookieSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: (preferences: CookiePreferences) => void;
}

export function CookieSettings({
  open,
  onOpenChange,
  onSave,
}: CookieSettingsProps) {
  const [preferences, setPreferences] = useState<CookiePreferences>(() => {
    const stored = getStoredPreferences();
    if (stored) return stored;
    return {
      necessary: true,
      analytics: true,
      functional: true,
      security: false,
      marketing: false,
    };
  });

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const save = useCallback(
    (prefs: CookiePreferences) => {
      storePreferences(prefs);
      onSave?.(prefs);
      onOpenChange(false);
    },
    [onSave, onOpenChange]
  );

  const handleAcceptAll = useCallback(() => {
    const all: CookiePreferences = {
      necessary: true,
      analytics: true,
      functional: true,
      security: true,
      marketing: true,
    };
    setPreferences(all);
    save(all);
  }, [save]);

  const handleRejectNonEssential = useCallback(() => {
    const essential: CookiePreferences = {
      necessary: true,
      analytics: false,
      functional: false,
      security: false,
      marketing: false,
    };
    setPreferences(essential);
    save(essential);
  }, [save]);

  const toggleCategory = useCallback((id: string, checked: boolean) => {
    setPreferences((prev) => ({ ...prev, [id]: checked }));
  }, []);

  // Close on escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  // Prevent body scroll when open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => onOpenChange(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Cookies Settings"
            className="relative z-10 mx-4 flex w-full max-w-[540px] flex-col rounded-2xl bg-white p-5 shadow-2xl sm:p-8"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <h2 className="text-base font-semibold text-meristem-grey-900 sm:text-lg">
                Cookies Settings 🍪
              </h2>
              <button
                onClick={() => onOpenChange(false)}
                className="flex size-8 items-center justify-center rounded-md text-meristem-grey-300 transition-colors hover:bg-meristem-grey-150 hover:text-meristem-grey-600"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Category list */}
            <div className="mt-4 flex flex-col gap-2.5 overflow-y-auto max-h-[55vh] pr-1 sm:mt-5 sm:gap-3 sm:max-h-[60vh]">
              {COOKIE_CATEGORIES.map((cat) => (
                <CookieCategoryItem
                  key={cat.id}
                  category={cat}
                  checked={preferences[cat.id as keyof CookiePreferences]}
                  expanded={expandedId === cat.id}
                  onToggle={(checked) => toggleCategory(cat.id, checked)}
                  onExpandToggle={() =>
                    setExpandedId((prev) =>
                      prev === cat.id ? null : cat.id
                    )
                  }
                />
              ))}
            </div>

            {/* Footer actions */}
            <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:items-center sm:gap-3">
              <button
                onClick={handleAcceptAll}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-meristem-green px-6 text-xs font-medium text-white transition-colors hover:bg-meristem-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-meristem-green/50 sm:h-10 sm:text-sm"
              >
                Accept all
              </button>
              <button
                onClick={handleRejectNonEssential}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-meristem-grey-250 bg-white px-6 text-xs font-medium text-meristem-grey-600 transition-colors hover:bg-meristem-grey-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-meristem-grey-200/50 sm:h-10 sm:text-sm"
              >
                Reject Non-Essential
              </button>
              <Link
                href="/cookies-policy"
                className="text-xs font-medium text-meristem-grey-400 underline decoration-meristem-grey-200 underline-offset-2 transition-colors hover:text-meristem-grey-600 sm:ml-auto sm:text-sm"
              >
                Cookies Policy
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Individual cookie category row ──────────────────────────────── */

function CookieCategoryItem({
  category,
  checked,
  expanded,
  onToggle,
  onExpandToggle,
}: {
  category: CookieCategory;
  checked: boolean;
  expanded: boolean;
  onToggle: (checked: boolean) => void;
  onExpandToggle: () => void;
}) {
  return (
    <div className="rounded-xl border border-meristem-grey-150 bg-meristem-grey-75 transition-colors">
      {/* Row */}
      <div
        role="button"
        tabIndex={0}
        onClick={onExpandToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onExpandToggle();
          }
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-4"
      >
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-meristem-grey-300 transition-transform duration-200",
            expanded && "rotate-180"
          )}
        />
        <span className="flex-1 text-left text-xs font-medium text-meristem-grey-800 sm:text-sm">
          {category.label}
        </span>

        {category.alwaysActive ? (
          <span className="shrink-0 text-[11px] font-medium text-meristem-grey-400 sm:text-xs">
            Always active
          </span>
        ) : (
          <div
            onClick={(e) => e.stopPropagation()}
            className="shrink-0"
          >
            <Switch
              checked={checked}
              onCheckedChange={onToggle}
              className="data-[state=checked]:bg-meristem-green data-[state=unchecked]:bg-meristem-grey-200"
            />
          </div>
        )}
      </div>

      {/* Description */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-3.5 pb-3 pl-9 text-[12px] leading-relaxed text-meristem-grey-400 sm:px-5 sm:pb-4 sm:pl-12 sm:text-[13px]">
              {category.description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Helper hook: auto-show popup if no consent stored ───────────── */

const subscribeNoop = () => () => {};
const getHasConsent = () => getStoredPreferences() !== null;
const getServerSnapshot = () => true; // assume consent on server to avoid showing popup during SSR

export function useCookieConsent() {
  const hasConsent = useSyncExternalStore(subscribeNoop, getHasConsent, getServerSnapshot);
  const [dismissed, setDismissed] = useState(false);

  const showCookieSettings = !hasConsent && !dismissed;

  const setShowCookieSettings = useCallback((open: boolean) => {
    if (!open) setDismissed(true);
  }, []);

  return { showCookieSettings, setShowCookieSettings } as const;
}
