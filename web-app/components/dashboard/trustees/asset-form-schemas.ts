import { z } from "zod";
import type { AssetCategory } from "./types";

const requiredString = (fieldName: string) =>
  z.string().min(1, `${fieldName} is required`);

const optionalString = z.string().optional();

const requiredNumber = (fieldName: string) =>
  z.coerce.number().positive(`${fieldName} must be greater than 0`);

const requiredSelect = (fieldName: string) =>
  z.string().min(1, `Please select ${fieldName}`);

const moneySchema = z.object({
  currency: z.string().min(1, "Currency is required"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
});

export const cashSchema = z.object({
  accountName: requiredString("Account name"),
  accountNumber: requiredString("Account number"),
  accountType: requiredSelect("an account type"),
  estimatedAmount: moneySchema,
  otherDetails: optionalString,
});

export const publicEquitiesSchema = z.object({
  companyType: requiredSelect("a company type"),
  brokerageHouse: requiredSelect("a brokerage house"),
  cscsNumber: requiredString("CSCS number"),
  chn: requiredString("CHN"),
  sharesOfCompany: requiredSelect("shares of listed company"),
  numberOfUnits: requiredNumber("Number of units"),
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export const privateEquitiesSchema = z.object({
  companyType: requiredSelect("a company type"),
  brokerageHouse: requiredSelect("a brokerage house"),
  sharesOfCompany: requiredSelect("shares of listed company"),
  numberOfUnits: requiredNumber("Number of units"),
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export const realEstateSchema = z.object({
  propertyType: requiredSelect("a property type"),
  propertyDescription: requiredString("Property description"),
  propertyAddress: requiredString("Property address"),
  estimatedValue: moneySchema,
  propertyDocument: z.any().optional(),
  otherDetails: optionalString,
});

export const fixedIncomeSchema = z.object({
  assetType: requiredSelect("an asset type"),
  investmentHouse: requiredSelect("an investment house"),
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export const intellectualPropertySchema = z.object({
  propertyType: requiredSelect("a property type"),
  registeredName: requiredString("Registered name"),
  propertyDescription: requiredString("Property description"),
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export const cryptoNftSchema = z.object({
  assetType: requiredSelect("an asset type"),
  walletAddress: requiredString("Wallet address"),
  platform: requiredString("Platform"),
  registeredEmail: requiredString("Registered email/unique ID"),
  assetWorth: moneySchema,
  otherDetails: optionalString,
});

export const digitalPlatformSchema = z.object({
  assetType: requiredSelect("an asset type"),
  platform: requiredString("Platform"),
  registeredEmail: requiredString("Registered email/unique ID"),
  assetWorth: moneySchema,
  otherDetails: optionalString,
});

export const fintechWalletsSchema = z.object({
  fintechApp: requiredSelect("a fintech app"),
  emailUniqueId: requiredString("Email/unique ID"),
  estimatedAmount: moneySchema,
  otherDetails: optionalString,
});

export const alternateAssetsBaseSchema = z.object({
  assetType: requiredSelect("an asset type"),
});

export const personalAssetsSchema = z.object({
  assetType: requiredSelect("an asset type"),
  assetDescription: requiredString("Asset description"),
  identifyingNumber: optionalString,
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export const pensionSchema = z.object({
  pfa: requiredSelect("a PFA"),
  rsa: requiredString("RSA number"),
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export const lifeInsuranceSchema = z.object({
  insuranceCompany: requiredSelect("an insurance company"),
  policyNumber: requiredString("Policy number"),
  expiryDate: z.date({ message: "Expiry date is required" }),
  estimatedValue: moneySchema,
  otherDetails: optionalString,
});

export function getSchemaForCategory(
  category: AssetCategory,
  alternateAssetType?: string
): z.ZodSchema {
  switch (category) {
    case "cash":
      return cashSchema;
    case "public_equities":
      return publicEquitiesSchema;
    case "private_equities":
      return privateEquitiesSchema;
    case "real_estate":
      return realEstateSchema;
    case "fixed_income":
      return fixedIncomeSchema;
    case "intellectual_property":
      return intellectualPropertySchema;
    case "alternate_assets":
      if (alternateAssetType === "Cryptocurrencies & NFT") {
        return cryptoNftSchema;
      } else if (alternateAssetType === "Digital Platform") {
        return digitalPlatformSchema;
      } else if (alternateAssetType === "Fintech Wallets") {
        return fintechWalletsSchema;
      }
      return alternateAssetsBaseSchema;
    case "personal_assets":
      return personalAssetsSchema;
    case "pension":
      return pensionSchema;
    case "life_insurance":
      return lifeInsuranceSchema;
    default:
      return z.object({});
  }
}

export type CashFormData = z.infer<typeof cashSchema>;
export type PublicEquitiesFormData = z.infer<typeof publicEquitiesSchema>;
export type PrivateEquitiesFormData = z.infer<typeof privateEquitiesSchema>;
export type RealEstateFormData = z.infer<typeof realEstateSchema>;
export type FixedIncomeFormData = z.infer<typeof fixedIncomeSchema>;
export type IntellectualPropertyFormData = z.infer<
  typeof intellectualPropertySchema
>;
export type CryptoNftFormData = z.infer<typeof cryptoNftSchema>;
export type DigitalPlatformFormData = z.infer<typeof digitalPlatformSchema>;
export type FintechWalletsFormData = z.infer<typeof fintechWalletsSchema>;
export type PersonalAssetsFormData = z.infer<typeof personalAssetsSchema>;
export type PensionFormData = z.infer<typeof pensionSchema>;
export type LifeInsuranceFormData = z.infer<typeof lifeInsuranceSchema>;
