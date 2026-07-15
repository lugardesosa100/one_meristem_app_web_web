export type LifestyleVerificationType = "PIN";

export type LifestyleStepStatus = "PENDING" | "INITIATED" | "VERIFIED" | "FAILED";

export interface LifestyleTransactionStep {
  type?: LifestyleVerificationType;
  status?: LifestyleStepStatus;
  failedAttempts?: number;
}

export interface LifestyleTransactionData {
  id: number;
  amount?: number;
  currentStage?: string;
  transactionStatus?: string;
  requiredSteps?: { steps?: LifestyleTransactionStep[] };
}

export interface LifestyleTransactionResponse {
  timestamp: string;
  status: string;
  message: string;
  data: LifestyleTransactionData;
  metadata: unknown | null;
}

export interface TransactionInitiateRequest {
  transactionId: number;
  verificationType: LifestyleVerificationType;
}

export interface TransactionVerifyRequest {
  transactionId: number;
  verificationRequest: {
    type: LifestyleVerificationType;
    requestPayload: { input: string };
  };
}

export interface TransactionActionResponse {
  timestamp: string;
  status: string;
  message: string;
  data: { message?: string; success?: boolean };
  metadata: unknown | null;
}

// ---------- Airtime ----------

export type AirtimeNetwork = "MTN" | "AIRTEL" | "GLO" | "T2";

export interface PurchaseAirtimePayload {
  amount: number;
  network: AirtimeNetwork;
  phoneNumber: string;
}

// ---------- Data ----------

export type DataNetwork = "MTN_DATA" | "AIRTEL_DATA" | "T2_DATA" | "GLO_DATA" | "SMILE" | "SWIFT";

export interface DataPlan {
  description: string;
  amount: number;
  validity: string;
  productId: string;
}

export interface DataPlansGroup {
  dailyPlans: DataPlan[];
  weeklyPlans: DataPlan[];
  monthlyPlans: DataPlan[];
  otherPlans: DataPlan[];
}

export interface DataPlansResponse {
  timestamp: string;
  status: string;
  message: string;
  data: DataPlansGroup[];
  metadata: unknown | null;
}

export interface BuyDataPayload {
  productId: string;
  amount: number;
  recipient: string;
  network: DataNetwork;
}

// ---------- Electricity ----------

export interface ElectricityProvider {
  serviceId: string;
  service: string;
}

export interface ElectricityProvidersResponse {
  timestamp: string;
  status: string;
  message: string;
  data: ElectricityProvider[];
  metadata: unknown | null;
}

export interface ValidateElectricityPayload {
  customerAccountId: string;
  serviceId: string;
}

export interface ValidateElectricityData {
  status: boolean;
  message: string;
  name: string;
  address: string;
  accountId: string;
  providerRef: string;
}

export interface ValidateElectricityResponse {
  timestamp: string;
  status: string;
  message: string;
  data: ValidateElectricityData;
  metadata: unknown | null;
}

export interface BuyElectricityPayload {
  customerAccountId: string;
  serviceId: string;
  amount: number;
  customerName: string;
  customerAddress: string;
}

// ---------- Cable TV (DSTV / GOTV / Startimes) ----------

export type DstvGotvProvider = "DSTV" | "GOTV";
export type CableProviderId = DstvGotvProvider | "STARTIMES";

export interface CablePricingOption {
  amount: number;
  invoicePeriod: number;
  monthsPaidFor: number;
}

export interface CableProduct {
  code: string;
  name: string;
  description: string;
  availablePricingOptions: CablePricingOption[];
}

export interface CableProductsResponse {
  timestamp: string;
  status: string;
  message: string;
  data: CableProduct[];
  metadata: unknown | null;
}

export interface ValidateDstvGotvPayload {
  cardNo: string;
  cableTV: DstvGotvProvider;
}

export interface ValidateDstvGotvData {
  status: boolean;
  message: string;
  validationResponse: {
    customerNo: string;
    accountStatus: string;
    firstname: string;
    lastname: string;
    customerType: string;
    invoicePeriod: number;
    dueDate: string;
    amount: number;
  };
}

export interface ValidateDstvGotvResponse {
  timestamp: string;
  status: string;
  message: string;
  data: ValidateDstvGotvData;
  metadata: unknown | null;
}

export interface BuyDstvGotvPayload {
  serviceId: DstvGotvProvider;
  cardNo: string;
  customerName: string;
  productCodes: string;
  amount: number;
  invoicePeriod: number;
  renew: boolean;
}

export interface ValidateStartimesPayload {
  startimesCardCode: string;
}

export interface ValidateStartimesData {
  status: boolean;
  message: string;
  customerName: string;
  balance: number;
  smartCardCode: string;
}

export interface ValidateStartimesResponse {
  timestamp: string;
  status: string;
  message: string;
  data: ValidateStartimesData;
  metadata: unknown | null;
}

export interface BuyStartimesPayload {
  smartCardCode: string;
  amount: number;
}
