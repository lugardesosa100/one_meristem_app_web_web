/**
 * Multi-step security verification flow (Change PIN, Reset PIN, Change Password).
 * Mirrors the wallet withdrawal verification pattern: start-process registers the
 * change and returns the required steps, initiate triggers a given step (sends an
 * OTP, preps a SmileID token, etc.), and verify submits proof for the current step.
 * The final verify call also carries the actual update payload (pinRequest /
 * updatePasswordRequest) once every step has been verified.
 */

/** Confirmed against the `StartSecurityCaptureRequest` Swagger enum (DEVICE_REGISTRATION is mobile-only, omitted here). */
export type SecurityType = "PIN_UPDATE" | "PIN_RESET" | "CHANGE_PASSWORD" | "MERITOKEN";

/** Confirmed against the `VerificationStep` Swagger enum. */
export type SecurityVerificationType = "PIN" | "OTP" | "MERITOKEN" | "TDS" | "LIVENESS_CHECK";

export type SecurityStepStatus = "PENDING" | "INITIATED" | "VERIFIED" | "FAILED";

export interface SecurityStep {
  type?: SecurityVerificationType;
  status?: SecurityStepStatus;
  failedAttempts?: number;
}

export interface StartSecurityProcessPayload {
  securityType: SecurityType;
}

export interface SecurityProcessData {
  id: number;
  securityType: SecurityType;
  requiredSteps?: { steps?: SecurityStep[] };
}

export interface StartSecurityProcessResponse {
  timestamp: string;
  status: string;
  message: string;
  data: SecurityProcessData;
  metadata: unknown | null;
}

export interface InitiateSecurityPayload {
  securityChangeId: number;
  verificationType: SecurityVerificationType;
}

export interface SecurityActionResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message?: string;
    success?: boolean;
  };
  metadata: unknown | null;
}

export interface SmartSelfieRequest {
  email?: string;
  images: { image: string; imageTypeId: number }[];
  sandboxResult?: string;
}

export interface SecurityVerificationRequestPayload {
  input?: string;
  smartSelfieRequest?: SmartSelfieRequest;
}

export interface UpdatePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface PinRequest {
  newPin: string;
  oldPin?: string;
  isNew?: 0 | 1;
}

export interface VerifySecurityPayload {
  securityChangeId: number;
  verificationRequest: {
    type: SecurityVerificationType;
    requestPayload: SecurityVerificationRequestPayload;
  };
  updatePasswordRequest?: UpdatePasswordRequest;
  pinRequest?: PinRequest;
}
