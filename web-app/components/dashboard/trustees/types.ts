export type AssetCategory =
  | "cash"
  | "public_equities"
  | "private_equities"
  | "real_estate"
  | "fixed_income"
  | "intellectual_property"
  | "alternate_assets"
  | "personal_assets"
  | "pension"
  | "life_insurance";

export type AlternateAssetType =
  | "crypto_nft"
  | "digital_platform"
  | "fintech_wallets";

export type CurrencyCode = "NGN" | "USD" | "EUR" | "CAD" | "GBP" | "AED";

export interface Currency {
  code: CurrencyCode;
  name: string;
  symbol: string;
  flag: string;
}

export interface AssetAllocation {
  name: string;
  value: number;
  color: string;
}

export interface CurrencyAssetData {
  totalValue: number;
  allocation: AssetAllocation[];
}

export interface AssetFormField {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "money" | "file" | "date" | "textarea";
  placeholder?: string;
  required: boolean;
  options?: string[];
  maxLength?: number;
}

export interface AssetCategoryConfig {
  id: AssetCategory;
  label: string;
  fields: AssetFormField[];
}
