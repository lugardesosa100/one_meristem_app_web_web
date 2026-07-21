import type { ApiMaritalStatus, ApiSpouseTitle, CreateSpousePayload } from "@/lib/api/user";

/**
 * The backend represents marital status and spouse title in three different shapes depending on
 * where you look: a UI label (form/display), an uppercase API string (write payload), and a
 * numeric code (read payload). These tables convert between all three — don't try to collapse
 * them into one enum, the read and write shapes genuinely differ.
 */

export const MARITAL_STATUS_OPTIONS = ["Single", "Divorced", "Widowed", "Married"] as const;
export type MaritalStatusUiLabel = (typeof MARITAL_STATUS_OPTIONS)[number];

const UI_TO_API_MARITAL_STATUS: Record<MaritalStatusUiLabel, ApiMaritalStatus> = {
  Single: "SINGLE",
  Divorced: "DIVORCED",
  Widowed: "WIDOWED",
  Married: "MARRIED",
};

const CODE_TO_UI_MARITAL_STATUS: Record<number, MaritalStatusUiLabel> = {
  1: "Single",
  2: "Divorced",
  3: "Widowed",
  4: "Married",
};

export function toApiMaritalStatus(uiLabel: string): ApiMaritalStatus | undefined {
  return UI_TO_API_MARITAL_STATUS[uiLabel as MaritalStatusUiLabel];
}

export function toUiMaritalStatusFromCode(code: number | undefined | null): MaritalStatusUiLabel | undefined {
  if (code == null) return undefined;
  return CODE_TO_UI_MARITAL_STATUS[code];
}

export function hasMaritalStatusSet(code: number | undefined | null): boolean {
  return code != null && code >= 1 && code <= 4;
}

export function isMarriedStatusCode(code: number | undefined | null): boolean {
  return code === 4;
}

export const SPOUSE_TITLE_OPTIONS = ["Mr.", "Dr.", "Mrs.", "Chief", "Ms."] as const;
export type SpouseTitleUiLabel = (typeof SPOUSE_TITLE_OPTIONS)[number];

const UI_TO_API_TITLE: Record<SpouseTitleUiLabel, ApiSpouseTitle> = {
  "Mr.": "MR",
  "Dr.": "DR",
  "Mrs.": "MRS",
  Chief: "CHIEF",
  "Ms.": "MISS",
};

// Title codes use their own ordering — distinct from the marital-status codes above.
const CODE_TO_UI_TITLE: Record<number, SpouseTitleUiLabel> = {
  1: "Mr.",
  2: "Dr.",
  3: "Mrs.",
  4: "Chief",
  5: "Ms.",
};

const API_TO_UI_TITLE: Record<ApiSpouseTitle, SpouseTitleUiLabel> = {
  MR: "Mr.",
  DR: "Dr.",
  MRS: "Mrs.",
  CHIEF: "Chief",
  MISS: "Ms.",
};

export function toApiSpouseTitle(uiLabel: string): ApiSpouseTitle | undefined {
  return UI_TO_API_TITLE[uiLabel as SpouseTitleUiLabel];
}

/** Handles both the numeric code returned by GET /users/base/spouse and the API string, just in case. */
export function toUiSpouseTitle(value: number | string | undefined | null): SpouseTitleUiLabel | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") return CODE_TO_UI_TITLE[value];
  return API_TO_UI_TITLE[value as ApiSpouseTitle];
}

export interface MaritalStatusFormInput {
  status: string;
  title?: string;
  fullName?: string;
  email?: string;
  nationalityId?: string | number;
  phoneNumber?: string;
}

/**
 * For Single/Divorced/Widowed the request body is `{ maritalStatus }` alone — no spouse fields,
 * even if the user had a spouse record on file from a previous "Married" state. For Married, all
 * five spouse fields are required and validated before the payload is built.
 */
export function buildCreateSpousePayload(input: MaritalStatusFormInput): CreateSpousePayload {
  const maritalStatus = toApiMaritalStatus(input.status);
  if (!maritalStatus) throw new Error("Please select a valid marital status");

  if (maritalStatus !== "MARRIED") {
    return { maritalStatus };
  }

  const title = toApiSpouseTitle(input.title ?? "");
  const nationalityId = Number(input.nationalityId);

  if (!title) throw new Error("Please select a valid title");
  if (!input.fullName?.trim()) throw new Error("Spouse full name is required");
  if (!input.email?.trim()) throw new Error("Spouse email is required");
  if (!nationalityId || Number.isNaN(nationalityId)) throw new Error("Please select a valid nationality");
  if (!input.phoneNumber?.trim()) throw new Error("Spouse phone number is required");

  return {
    maritalStatus,
    title,
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    nationalityId,
    phoneNumber: input.phoneNumber,
  };
}
