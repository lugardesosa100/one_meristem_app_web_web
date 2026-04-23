import type { MyInvestmentItem } from "@/lib/types/wealth";

export interface DependentProfileMock {
  id: string;
  label: string;
  portfolioBalance: string;
  dailyChange: string;
  investments: MyInvestmentItem[];
}

export const DEPENDENTS_MOCK_DATA: DependentProfileMock[] = [
  {
    id: "dependent-1",
    label: "Dependent 1",
    portfolioBalance: "200,000,983.24",
    dailyChange: "+N4,293.30 today",
    investments: [
      {
        placementId: "dep-1-mmf",
        productDescription: "Money Market Fund",
        investmentAmount: 500000.9,
        currencyId: "NGN",
        status: "Ongoing",
      },
      {
        placementId: "dep-1-dmf",
        productDescription: "Dollar Mutual Fund",
        investmentAmount: 9500,
        currencyId: "USD",
        status: "Ongoing",
      },
      {
        placementId: "dep-1-gbp",
        productDescription: "Sterling Growth Fund",
        investmentAmount: 7200,
        currencyId: "GBP",
        status: "Ongoing",
      },
    ],
  },
  {
    id: "dependent-2",
    label: "Dependent 2",
    portfolioBalance: "200,000,983.24",
    dailyChange: "+N4,293.30 today",
    investments: [
      {
        placementId: "dep-2-mmf",
        productDescription: "Money Market Fund",
        investmentAmount: 500000.9,
        currencyId: "NGN",
        status: "Ongoing",
      },
      {
        placementId: "dep-2-dmf",
        productDescription: "Dollar Mutual Fund",
        investmentAmount: 9500,
        currencyId: "USD",
        status: "Ongoing",
      },
      {
        placementId: "dep-2-gbp",
        productDescription: "Sterling Growth Fund",
        investmentAmount: 7200,
        currencyId: "GBP",
        status: "Ongoing",
      },
    ],
  },
  {
    id: "dependent-3",
    label: "Dependent 3",
    portfolioBalance: "200,000,983.24",
    dailyChange: "+N4,293.30 today",
    investments: [
      {
        placementId: "dep-3-mmf",
        productDescription: "Money Market Fund",
        investmentAmount: 500000.9,
        currencyId: "NGN",
        status: "Ongoing",
      },
      {
        placementId: "dep-3-dmf",
        productDescription: "Dollar Mutual Fund",
        investmentAmount: 9500,
        currencyId: "USD",
        status: "Ongoing",
      },
      {
        placementId: "dep-3-gbp",
        productDescription: "Sterling Growth Fund",
        investmentAmount: 7200,
        currencyId: "GBP",
        status: "Ongoing",
      },
    ],
  },
];