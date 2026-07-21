export interface PfaOption {
  id: number;
  name: string;
}

export interface PfaListResponse {
  timestamp: string;
  status: string;
  message: string;
  data: PfaOption[];
  metadata: unknown | null;
}

/* ── Beneficiaries ── */

export interface Beneficiary {
  id: number;
  fullName: string;
  address: string;
  phone: string;
  email: string;
  valuesPercentage?: string;
  gift?: string;
  relationship: string;
}

export interface AddBeneficiaryPayload {
  fullName: string;
  address: string;
  phone: string;
  email: string;
  valuesPercentage: string;
  gift: string;
  relationship: string;
}

export interface BeneficiariesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: Beneficiary[];
  metadata: unknown | null;
}

export interface BeneficiaryResponse {
  timestamp: string;
  status: string;
  message: string;
  data: Beneficiary;
  metadata: unknown | null;
}

/* ── Bank Details ── */

export interface WillBankDetail {
  id: number;
  bankName: string;
  accountNumber: string;
  branch: string;
  accountType: string;
  accountName: string;
}

export type AddBankDetailPayload = Omit<WillBankDetail, "id">;

export interface BankDetailsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillBankDetail[];
  metadata: unknown | null;
}

export interface BankDetailResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillBankDetail;
  metadata: unknown | null;
}

/* ── Executors ── */

export interface WillExecutor {
  id: number;
  executorName: string;
  phoneNumber: string;
  email: string;
  executorOrder?: number;
}

export interface AddExecutorPayload {
  executorName: string;
  phoneNumber: string;
  email: string;
  executorOrder: number;
}

export interface ExecutorsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillExecutor[];
  metadata: unknown | null;
}

export interface ExecutorResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillExecutor;
  metadata: unknown | null;
}

/* ── Shares ── */

export interface WillShare {
  id: number;
  shareholderName: string;
  shareName: string;
  cscsNumber: string;
  brokerageHouse: string;
}

export type AddSharePayload = Omit<WillShare, "id">;

export interface SharesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillShare[];
  metadata: unknown | null;
}

export interface ShareResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillShare;
  metadata: unknown | null;
}

/* ── Shared ── */

export interface WillDeleteResponse {
  timestamp: string;
  status: string;
  message: string;
  data: Record<string, never>;
  metadata: unknown | null;
}

/* ── Will Application (staged Simple Will flow) ── */

export interface WillPersonalInfo {
  id?: number;
  title: string;
  surname: string;
  firstName: string;
  otherName?: string;
  address: string;
  phoneNumber: string;
  email: string;
  maritalStatus: string;
  typeOfMarriage: string;
  meansOfIdentification: string;
  imageKey?: string;
  imageType?: string;
  contentType?: string;
}

export type SavePersonalInfoPayload = WillPersonalInfo;

export interface WillAssetDetails {
  id?: number;
  pfa: string;
  rsaNumber: string;
}

export interface SaveAssetDetailsPayload {
  pfa: string;
  rsaNumber: string;
  bankDetails: AddBankDetailPayload[];
  shares: AddSharePayload[];
}

export interface SaveBeneficiariesStagePayload {
  executors: AddExecutorPayload[];
  beneficiaries: AddBeneficiaryPayload[];
}

export interface CheckoutPayload {
  keepCopy: boolean;
  termsAccepted: boolean;
}

export interface WillApplicationData {
  uuid: string;
  customerId: string;
  applicationStatus: string;
  keepCopy: boolean;
  termsAccepted: boolean;
  feeAmount: number;
  personalInfo?: WillPersonalInfo;
  assetDetails?: WillAssetDetails;
  bankDetails?: WillBankDetail[];
  shares?: WillShare[];
  executors?: WillExecutor[];
  beneficiaries?: Beneficiary[];
}

export interface WillApplicationResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillApplicationData;
  metadata: unknown | null;
}

export interface WillApplicationsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: WillApplicationData[];
  metadata: unknown | null;
}
