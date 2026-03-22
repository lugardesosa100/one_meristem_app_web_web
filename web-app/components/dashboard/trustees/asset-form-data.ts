import type {
  Currency,
  CurrencyCode,
  CurrencyAssetData,
  AssetCategory,
  AssetFormField,
} from "./types";

export const currencies: Currency[] = [
  { code: "NGN", name: "Naira", symbol: "₦", flag: "🇳🇬" },
  { code: "USD", name: "Dollar", symbol: "$", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺" },
  { code: "GBP", name: "Pound", symbol: "£", flag: "🇬🇧" },
  { code: "CAD", name: "CAD", symbol: "C$", flag: "🇨🇦" },
  { code: "AED", name: "Dirham", symbol: "د.إ", flag: "🇦🇪" },
];

export const assetDataByCurrency: Record<CurrencyCode, CurrencyAssetData> = {
  NGN: {
    totalValue: 150000000,
    allocation: [
      { name: "Pension", value: 38.6, color: "#5091cd" },
      { name: "Real Estate", value: 22.5, color: "#28b67a" },
      { name: "Private Equities", value: 30.8, color: "#e87a5d" },
      { name: "Cash", value: 8.1, color: "#9253a1" },
    ],
  },
  USD: {
    totalValue: 95000,
    allocation: [
      { name: "Public Equities", value: 42.0, color: "#5091cd" },
      { name: "Fixed Income", value: 28.5, color: "#28b67a" },
      { name: "Alternate Assets", value: 18.0, color: "#e87a5d" },
      { name: "Cash", value: 11.5, color: "#9253a1" },
    ],
  },
  EUR: {
    totalValue: 88000,
    allocation: [
      { name: "Fixed Income", value: 35.0, color: "#5091cd" },
      { name: "Real Estate", value: 30.0, color: "#28b67a" },
      { name: "Life Insurance", value: 20.5, color: "#e87a5d" },
      { name: "Pension", value: 14.5, color: "#9253a1" },
    ],
  },
  GBP: {
    totalValue: 76000,
    allocation: [
      { name: "Pension", value: 45.0, color: "#5091cd" },
      { name: "Public Equities", value: 25.0, color: "#28b67a" },
      { name: "Cash", value: 18.0, color: "#e87a5d" },
      { name: "Life Insurance", value: 12.0, color: "#9253a1" },
    ],
  },
  CAD: {
    totalValue: 125000,
    allocation: [
      { name: "Real Estate", value: 40.0, color: "#28b67a" },
      { name: "Private Equities", value: 25.0, color: "#e87a5d" },
      { name: "Intellectual Property", value: 20.0, color: "#5091cd" },
      { name: "Personal Assets", value: 15.0, color: "#9253a1" },
    ],
  },
  AED: {
    totalValue: 350000,
    allocation: [
      { name: "Real Estate", value: 55.0, color: "#28b67a" },
      { name: "Alternate Assets", value: 22.0, color: "#e87a5d" },
      { name: "Cash", value: 15.0, color: "#9253a1" },
      { name: "Fixed Income", value: 8.0, color: "#5091cd" },
    ],
  },
};

export const assetCategories: { id: AssetCategory; label: string }[] = [
  { id: "real_estate", label: "Real Estate" },
  { id: "public_equities", label: "Public Equities" },
  { id: "private_equities", label: "Private Equities" },
  { id: "fixed_income", label: "Fixed Income/ Money Market" },
  { id: "intellectual_property", label: "Intellectual Property" },
  { id: "alternate_assets", label: "Alternate Assets" },
  { id: "personal_assets", label: "Personal Assets" },
  { id: "pension", label: "Pension" },
  { id: "life_insurance", label: "Life Insurance" },
  { id: "cash", label: "Cash" },
];

export const propertyTypes = [
  "Commercial",
  "Residential",
  "Personal Home",
  "Land",
];

export const accountTypes = ["Savings", "Current"];

export const companyTypesPublic = ["Public", "Others"];
export const companyTypesPrivate = ["Private", "Others"];

export const assetTypesFixedIncome = [
  "Mutual Funds",
  "Commercial Papers",
  "Bonds",
  "Treasury Bills",
  "Funds Deposit",
  "Fixed Deposit",
  "Others",
];

export const intellectualPropertyTypes = [
  "Copyright",
  "Patent",
  "Trademark",
  "Design",
];

export const alternateAssetTypes = [
  "Cryptocurrencies & NFT",
  "Digital Platform",
  "Fintech Wallets",
];

export const brokerageHouses = [
  "Absa Securities Nigeria Limited",
  "Afrinvest Securities Limited",
  "Anchoria Investment and Securities Limited",
  "Apel Asset Limited",
  "APT Securities & Funds Limited",
  "ARM Securities Limited",
  "Arthur Stevens Asset Management Limited",
  "Associated Asset Managers Limited",
  "Atlass Portfolio Limited",
  "Ava Securities Limited",
  "Meristem Stockbrokers Limited",
  "Stanbic IBTC Stockbrokers Limited",
  "United Capital Securities Limited",
  "Vetiva Securities Limited",
  "Others",
];

export const listedCompanies = [
  "ACCESS HOLDINGS PLC",
  "AFRICA PRUDENTIAL PLC",
  "AIRTEL AFRICA PLC",
  "BUA CEMENT PLC",
  "BUA FOODS PLC",
  "DANGOTE CEMENT PLC",
  "ECOBANK TRANSNATIONAL INCORPORATED",
  "FBN HOLDINGS PLC",
  "FIDELITY BANK PLC",
  "GUARANTY TRUST HOLDING COMPANY PLC",
  "MTN NIGERIA COMMUNICATIONS PLC",
  "NESTLE NIGERIA PLC.",
  "NIGERIAN BREWERIES PLC",
  "SEPLAT ENERGY PLC",
  "STANBIC IBTC HOLDINGS PLC",
  "UNITED BANK FOR AFRICA PLC",
  "ZENITH BANK PLC",
  "Others",
];

export const investmentHouses = [
  "Meristem Wealth Management",
  "Aiico Capital",
  "Afrinvest Limited",
  "ARM",
  "Coronation Asset Management",
  "FBN Quest Limited",
  "FSDH",
  "Stanbic IBTC Asset Management",
  "United Capital",
  "Zenith Capital",
  "OTHERS",
];

export const pfaList = [
  "ARM Pension Managers",
  "Crusader Sterling Pensions Limited",
  "FCMB Pensions Limited",
  "Fidelity Pension Managers",
  "First Guarantee Pension Limited",
  "Guarantee Trust pension managers limited",
  "Leadway Pensure PFA Limited",
  "Premium Pension Limited",
  "Stanbic IBTC pension Managers Limited",
  "Others",
];

export const insuranceCompanies = [
  "African Alliance Insurance Company Ltd",
  "AIICO Insurance Plc",
  "AXA Mansard Insurance Plc",
  "Cornerstone Insurance Plc",
  "Custodian & Allied Insurance Limited",
  "FBN Insurance Limited",
  "Leadway Assurance Company Limited",
  "Mutual Benefits Assurance Plc",
  "NEM Insurance Plc",
  "SUNU Assurance Plc",
  "Zenith General Insurance Company Limited",
  "OTHERS",
];

export const fintechApps = [
  "PiggyVest",
  "Cowrywise",
  "Grey",
  "Risevest",
  "Bamboo",
  "Chaka",
  "Kuda Bank",
  "Opay",
  "PalmPay",
  "Moniepoint",
  "Carbon",
  "Other",
];

export const personalAssetTypes = [
  "Vehicle",
  "Jewelry",
  "Art & Collectibles",
  "Electronics",
  "Furniture",
  "Other",
];

export function getFormFieldsForCategory(
  category: AssetCategory
): AssetFormField[] {
  switch (category) {
    case "cash":
      return [
        {
          name: "accountName",
          label: "Account Name",
          type: "text",
          placeholder: "Enter Account Name",
          required: true,
          maxLength: 100,
        },
        {
          name: "accountNumber",
          label: "Account Number",
          type: "text",
          placeholder: "Enter Account Number",
          required: true,
          maxLength: 20,
        },
        {
          name: "accountType",
          label: "Account Type",
          type: "select",
          placeholder: "Select Account Type",
          required: true,
          options: accountTypes,
        },
        {
          name: "estimatedAmount",
          label: "Estimated Amount",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "public_equities":
      return [
        {
          name: "companyType",
          label: "Company Type",
          type: "select",
          placeholder: "Choose Company Type",
          required: true,
          options: companyTypesPublic,
        },
        {
          name: "brokerageHouse",
          label: "Brokerage House",
          type: "select",
          placeholder: "Choose Brokerage House",
          required: true,
          options: brokerageHouses,
        },
        {
          name: "cscsNumber",
          label: "CSCS Number",
          type: "text",
          placeholder: "Enter CSCS Number",
          required: true,
          maxLength: 50,
        },
        {
          name: "chn",
          label: "CHN",
          type: "text",
          placeholder: "Enter CHN",
          required: true,
          maxLength: 50,
        },
        {
          name: "sharesOfCompany",
          label: "Shares of Listed Company",
          type: "select",
          placeholder: "Select Shares of Listed Company",
          required: true,
          options: listedCompanies,
        },
        {
          name: "numberOfUnits",
          label: "Number of Units",
          type: "number",
          placeholder: "Enter Number of Units owned",
          required: true,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "private_equities":
      return [
        {
          name: "companyType",
          label: "Company Type",
          type: "select",
          placeholder: "Choose Company Type",
          required: true,
          options: companyTypesPrivate,
        },
        {
          name: "brokerageHouse",
          label: "Brokerage House",
          type: "select",
          placeholder: "Choose Brokerage House",
          required: true,
          options: brokerageHouses,
        },
        {
          name: "sharesOfCompany",
          label: "Shares of Listed Company",
          type: "select",
          placeholder: "Select Shares of Listed Company",
          required: true,
          options: listedCompanies,
        },
        {
          name: "numberOfUnits",
          label: "Number of Units",
          type: "number",
          placeholder: "Enter Number of Units owned",
          required: true,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "real_estate":
      return [
        {
          name: "propertyType",
          label: "Property Type",
          type: "select",
          placeholder: "Select Property Type",
          required: true,
          options: propertyTypes,
        },
        {
          name: "propertyDescription",
          label: "Property Description",
          type: "text",
          placeholder: "Land Size, duplex, Number of rooms, etc",
          required: true,
          maxLength: 255,
        },
        {
          name: "propertyAddress",
          label: "Property Address",
          type: "text",
          placeholder: "Enter Street, City, State and Country",
          required: true,
          maxLength: 255,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "propertyDocument",
          label: "Property Document",
          type: "file",
          placeholder: "Click to upload or drag and drop",
          required: false,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter additional information",
          required: false,
          maxLength: 300,
        },
      ];

    case "fixed_income":
      return [
        {
          name: "assetType",
          label: "Asset Type",
          type: "select",
          placeholder: "Select Asset Type",
          required: true,
          options: assetTypesFixedIncome,
        },
        {
          name: "investmentHouse",
          label: "Investment House",
          type: "select",
          placeholder: "Select Investment House",
          required: true,
          options: investmentHouses,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "intellectual_property":
      return [
        {
          name: "propertyType",
          label: "Property Type",
          type: "select",
          placeholder: "Select Property Type",
          required: true,
          options: intellectualPropertyTypes,
        },
        {
          name: "registeredName",
          label: "Registered Name",
          type: "text",
          placeholder: "Enter Registered property Name",
          required: true,
          maxLength: 100,
        },
        {
          name: "propertyDescription",
          label: "Property Description",
          type: "text",
          placeholder: "Briefly describe Intellectual Property",
          required: true,
          maxLength: 255,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "alternate_assets":
      return [
        {
          name: "assetType",
          label: "Asset Type",
          type: "select",
          placeholder: "Select Asset Type",
          required: true,
          options: alternateAssetTypes,
        },
      ];

    case "personal_assets":
      return [
        {
          name: "assetType",
          label: "Asset Type",
          type: "select",
          placeholder: "Select Asset Type",
          required: true,
          options: personalAssetTypes,
        },
        {
          name: "assetDescription",
          label: "Asset Description",
          type: "text",
          placeholder: "Briefly describe Personal Asset",
          required: true,
          maxLength: 255,
        },
        {
          name: "identifyingNumber",
          label: "Identifying Number",
          type: "text",
          placeholder: "e.g. Car Plate Number",
          required: false,
          maxLength: 100,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "pension":
      return [
        {
          name: "pfa",
          label: "PFA(PENSION FUND ADMINISTRATOR)",
          type: "select",
          placeholder: "Select PFA(PENSION FUND ADMINISTRATOR)",
          required: true,
          options: pfaList,
        },
        {
          name: "rsa",
          label: "RSA (RETIREMENT SAVINGS ACCOUNT)",
          type: "text",
          placeholder: "Enter RSA Number",
          required: true,
          maxLength: 100,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "life_insurance":
      return [
        {
          name: "insuranceCompany",
          label: "Insurance Company",
          type: "select",
          placeholder: "Select Insurance Company",
          required: true,
          options: insuranceCompanies,
        },
        {
          name: "policyNumber",
          label: "Policy Number",
          type: "text",
          placeholder: "Enter Policy Number",
          required: true,
          maxLength: 100,
        },
        {
          name: "expiryDate",
          label: "Expiry date",
          type: "date",
          placeholder: "Select Insurance Expiry Date",
          required: true,
        },
        {
          name: "estimatedValue",
          label: "Estimated Value",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    default:
      return [];
  }
}

export function getAlternateAssetFields(assetType: string): AssetFormField[] {
  switch (assetType) {
    case "Cryptocurrencies & NFT":
      return [
        {
          name: "assetType",
          label: "Asset Type",
          type: "select",
          placeholder: "Select Asset Type",
          required: true,
          options: alternateAssetTypes,
        },
        {
          name: "walletAddress",
          label: "Wallet Address",
          type: "text",
          placeholder: "Enter Valid Wallet Address",
          required: true,
          maxLength: 300,
        },
        {
          name: "platform",
          label: "Platform",
          type: "text",
          placeholder: "Enter Asset Platform",
          required: true,
          maxLength: 255,
        },
        {
          name: "registeredEmail",
          label: "Registered Email/ Unique ID",
          type: "text",
          placeholder: "Enter your Unique ID",
          required: true,
          maxLength: 150,
        },
        {
          name: "assetWorth",
          label: "Asset Worth",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "Digital Platform":
      return [
        {
          name: "assetType",
          label: "Asset Type",
          type: "select",
          placeholder: "Select Asset Type",
          required: true,
          options: alternateAssetTypes,
        },
        {
          name: "platform",
          label: "Platform",
          type: "text",
          placeholder: "Enter Asset Platform",
          required: true,
          maxLength: 150,
        },
        {
          name: "registeredEmail",
          label: "Registered Email/ Unique ID",
          type: "text",
          placeholder: "Enter your Unique ID",
          required: true,
          maxLength: 150,
        },
        {
          name: "assetWorth",
          label: "Asset Worth",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    case "Fintech Wallets":
      return [
        {
          name: "fintechApp",
          label: "Fintech App",
          type: "select",
          placeholder: "Choose Fintech App",
          required: true,
          options: fintechApps,
        },
        {
          name: "emailUniqueId",
          label: "Email/Unique ID",
          type: "text",
          placeholder: "Enter app email/unique ID",
          required: true,
          maxLength: 150,
        },
        {
          name: "estimatedAmount",
          label: "Estimated Amount",
          type: "money",
          placeholder: "Enter amount",
          required: true,
        },
        {
          name: "otherDetails",
          label: "Other Details (Optional)",
          type: "textarea",
          placeholder: "Enter Additional Information",
          required: false,
          maxLength: 300,
        },
      ];

    default:
      return [
        {
          name: "assetType",
          label: "Asset Type",
          type: "select",
          placeholder: "Select Asset Type",
          required: true,
          options: alternateAssetTypes,
        },
      ];
  }
}
