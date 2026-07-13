export interface MyOfferRecord {
  id: string;
  symbol: string;
  companyName: string;
  logo: string;
  units: number;
  valuePaid: number;
  totalValue: number;
  pricePerShare: number;
  name: string;
  customerType: "Individual" | "Corporate";
  status: "Applied";
}

export const myOffersData: MyOfferRecord[] = [
  {
    id: "fcmb-public-offer",
    symbol: "FCMB",
    companyName: "First City Monument Bank",
    logo: "/images/fcmb-bank-logo.jpg",
    units: 4_500_000,
    valuePaid: 180_000_000,
    totalValue: 200_000_983.24,
    pricePerShare: 10.5,
    name: "Oladapo Ebenezer",
    customerType: "Individual",
    status: "Applied",
  },
  {
    id: "dangote-refinaries-public-offer",
    symbol: "DANGOTE",
    companyName: "Dangote Refinaries",
    logo: "/images/dangote-logo.png",
    units: 145_800,
    valuePaid: 8_000_000,
    totalValue: 8_450_000,
    pricePerShare: 54.87,
    name: "Oladapo Ebenezer",
    customerType: "Individual",
    status: "Applied",
  },
];

export function getMyOffer(id: string): MyOfferRecord | null {
  return myOffersData.find((offer) => offer.id === id) ?? null;
}
