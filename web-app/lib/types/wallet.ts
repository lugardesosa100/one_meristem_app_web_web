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
  data: WalletBalance[];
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
