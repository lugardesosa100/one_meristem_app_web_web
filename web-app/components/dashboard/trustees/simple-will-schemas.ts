import * as z from "zod";

// Step 1: Personal Information
export const personalInformationSchema = z.object({
  title: z.string().min(1, "Please select a title"),
  lastName: z.string().min(1, "Last name is required"),
  firstName: z.string().min(1, "First name is required"),
  emailAddress: z.string().email("Please enter a valid email address"),
  phoneNumber: z.object({
    countryCode: z.string(),
    number: z.string().min(10, "Phone number must be at least 10 digits"),
  }),
  middleName: z.string().optional(),
  maritalStatus: z.string().min(1, "Please select a marital status"),
});

// Step 2: Beneficiary
export const beneficiarySchema = z.object({
  assetCategory: z.string().min(1, "Please select an asset category"),
  property: z.string().min(1, "Please select a property"),
  beneficiaryDetails: z.array(z.string()).min(1, "At least one beneficiary is required"),
});

// Step 3: Will Executor
export const willExecutorSchema = z.object({
  executorName: z.string().min(1, "Will executor name is required"),
  executorAddress: z.string().min(1, "Will executor address is required"),
});

// Combined schema for the entire form
export const simpleWillFormSchema = z.object({
  personalInformation: personalInformationSchema,
  beneficiary: beneficiarySchema,
  willExecutor: willExecutorSchema,
});

export type PersonalInformationFormData = z.infer<
  typeof personalInformationSchema
>;
export type BeneficiaryFormData = z.infer<typeof beneficiarySchema>;
export type WillExecutorFormData = z.infer<typeof willExecutorSchema>;
export type SimpleWillFormData = z.infer<typeof simpleWillFormSchema>;

// Form options/select options
export const titleOptions = [
  "Mr",
  "Mrs",
  "Miss",
  "Ms",
  "Dr",
  "Prof",
  "Engr",
  "Chief",
  "Alhaji",
  "Alhaja",
];

export const maritalStatusOptions = [
  "Single",
  "Married",
  "Divorced",
  "Widowed",
  "Separated",
];

export const assetCategoryOptions = [
  "Real Estate",
  "Cash",
  "Public Equities",
  "Fixed Income / Money Market",
  "Intellectual Properties",
  "Alternate Assets",
  "Pensions",
  "Life Insurance",
];

// Mock data - in real app, this would come from API based on selected assets
export const propertyOptions = [
  "Property 1",
  "Property 2",
  "Property 3",
];

// Mock data - in real app, this would come from API
export const beneficiaryOptions = [
  "Bianca N.",
  "Tobias N.",
  "Favour S.",
];
