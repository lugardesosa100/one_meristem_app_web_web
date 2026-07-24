export interface BankAccountDetail {
  accountNumber: string;
  accountName: string;
  bankCode: string;
  bankName: string;
}

export interface WalletBalance {
  walletId: string;
  symplusAccountNo: string;
  bankAccountDetails: BankAccountDetail[];
  status: string | null;
  availableBalance: number;
  currency: string;
}

export interface WalletBalanceResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WalletBalance;
  metadata: unknown | null;
}

export interface WalletTransaction {
  accountName: string;
  accountNo: string;
  alternateAccountNo: string | null;
  businessDate: string;
  chequeReference: string | null;
  currencyId: string;
  currencyName: string;
  customerId: string;
  effectiveDate: string;
  isReversedYesno: string;
  nubanAccountNo: string | null;
  processingDate: string;
  transactionAmount: number;
  transactionDescription: string;
  transactionNumber: number;
  transactionReference: string;
  transactionType: "Credit" | "Debit";
}

export interface WalletTransactionsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WalletTransaction[];
  metadata: unknown | null;
}

export interface WalletStatementData {
  message: string;
  success: boolean;
}

export interface WalletStatementResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WalletStatementData;
  metadata: unknown | null;
}

export interface Bank {
  bankCode: string;
  bankName: string;
  coreBankCode: string;
}

export interface BanksResponse {
  timestamp: string;
  status: string;
  message: string;
  data: Bank[];
  metadata: unknown | null;
}

export interface ResolveAccountRequest {
  accountNumber: string;
  bankCode: string;
  country?: string;
}

export interface ResolveAccountData {
  accountName?: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
}

export interface ResolveAccountResponse {
  timestamp: string;
  status: string;
  message: string;
  data: ResolveAccountData;
  metadata: unknown | null;
}

export function resolveAccountDisplayName(data: ResolveAccountData): string | null {
  if (data.accountName) return data.accountName;
  const parts = [data.firstName, data.middleName, data.lastName].filter(Boolean);
  return parts.length ? parts.join(" ") : null;
}

export interface MiddlewareCustomerResponseData {
  customerId?: string;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNo?: string;
  altBankName?: string;
  altBankAccountName?: string;
  altBankAccountNo?: string;
  bankCode?: string;
  altBankCode?: string;
}

export interface WithdrawalAccountsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: MiddlewareCustomerResponseData | null;
  metadata: unknown | null;
}

export interface AddAccountNumberRequest {
  coreBankCode: string;
  bankCode: string;
  accountNumber: string;
  isDefault: boolean;
}

export interface UpdateResponse {
  timestamp: string;
  status: string;
  message: string;
  data: {
    message?: string;
    success?: boolean;
  };
  metadata: unknown | null;
}

export interface WithdrawalRequest {
  amount?: number;
  narration?: string;
  accountNumber?: string;
  coreBankCode?: string;
}

export type WithdrawalVerificationType =
  | "PIN"
  | "OTP"
  | "MERITOKEN"
  | "TDS"
  | "LIVENESS_CHECK"
  | "SMART_SELFIE";

export type WithdrawalVerificationStepStatus =
  | "PENDING"
  | "INITIATED"
  | "VERIFIED"
  | "FAILED";

export type WithdrawalTransactionStatus =
  | "CREATED"
  | "PENDING_APPROVAL"
  | "PARTIALLY_APPROVED"
  | "APPROVED"
  | "EXECUTED"
  | "REJECTED"
  | "EXPIRED";

export interface VerificationRequestPayload {
  input?: string;
  smartSelfieRequest?: {
    images: { image: string; imageTypeId: number }[];
    sandboxResult?: string;
  };
}

export interface VerificationRequest {
  type: WithdrawalVerificationType;
  requestPayload: VerificationRequestPayload;
}

export interface WithdrawalVerificationRequest {
  withdrawalId: number;
  verificationRequest: VerificationRequest;
}

export interface WithdrawalInitiationRequest {
  withdrawalId: number;
  verificationType: WithdrawalVerificationType;
}

export interface WithdrawalStep {
  type?: WithdrawalVerificationType;
  status?: WithdrawalVerificationStepStatus;
  failedAttempts?: number;
}

export interface WithdrawalData {
  id?: number;
  walletId?: string;
  accountNumber?: string;
  accountName?: string;
  bankCode?: string;
  bankName?: string;
  amount?: number;
  currentStage?: string;
  transactionStatus?: WithdrawalTransactionStatus | string;
  requiredSteps?: { steps?: WithdrawalStep[] };
}

export interface WithdrawalResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WithdrawalData;
  metadata: unknown | null;
}
