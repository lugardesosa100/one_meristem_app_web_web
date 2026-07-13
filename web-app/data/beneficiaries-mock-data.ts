export interface BeneficiaryRecord {
  id: string;
  name: string;
  email: string;
  relationship: string;
}

export const beneficiariesData: BeneficiaryRecord[] = [
  { id: "1", name: "Sylvester Uchenna", email: "sylvester.uchenna@gmail.com", relationship: "Spouse" },
  { id: "2", name: "Merit Damola", email: "merit.damola@gmail.com", relationship: "Sister" },
  { id: "3", name: "Shilola Uchenna", email: "shilola.uchenna@gmail.com", relationship: "Daughter" },
  { id: "4", name: "Adaramogun Junior", email: "adaramogun.junior@gmail.com", relationship: "Friend" },
  { id: "5", name: "Clinton Francis", email: "clinton.francis@gmail.com", relationship: "Sister" },
];
