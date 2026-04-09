/* ── Mock data for target savings ── */

export interface TargetSavingsPlan {
  id: string;
  name: string;
  balance: number;
  targetAmount: number;
  currency: string;
  savingsProgress: number;
  status: "ongoing" | "completed";
  timeLeft?: string;
  frequency: string;
  contributionAmount: number;
  nextDueDate: string;
  dailyInterest: string;
  startDate: string;
  maturityDate: string;
  transactions: TargetSavingsTransaction[];
}

export interface TargetSavingsTransaction {
  id: string;
  description: string;
  date: string;
  amount: number;
  currency: string;
  status: "Successful" | "Failed" | "Pending";
  type: "credit" | "debit";
}

export const targetSavingsSummary = {
  totalBalance: 45200980.5,
  gain: 4293.3,
  gainPeriod: "10 days",
};

export const targetSavingsPlans: TargetSavingsPlan[] = [
  {
    id: "1",
    name: "Esse's School Fees",
    balance: 20000983.24,
    targetAmount: 16500000,
    currency: "₦",
    savingsProgress: 43.8,
    status: "ongoing",
    timeLeft: "2 months left",
    frequency: "Monthly",
    contributionAmount: 1500000,
    nextDueDate: "12/02/2026",
    dailyInterest: "15.03%",
    startDate: "2nd March, 2026",
    maturityDate: "17th February, 2026",
    transactions: [
      {
        id: "t1",
        description: "Money Market Fund Top-up",
        date: "August 26, 2025",
        amount: 500000,
        currency: "₦",
        status: "Successful",
        type: "credit",
      },
      {
        id: "t2",
        description: "Q4 MMF Dividend Reinvestment",
        date: "July 10, 2025",
        amount: 3000.54,
        currency: "₦",
        status: "Successful",
        type: "debit",
      },
      {
        id: "t3",
        description: "Money Market Fund Booking",
        date: "July 1, 2025",
        amount: 300000.54,
        currency: "₦",
        status: "Successful",
        type: "credit",
      },
    ],
  },
  {
    id: "2",
    name: "House Savings",
    balance: 3000,
    targetAmount: 100000,
    currency: "₦",
    savingsProgress: 2.9,
    status: "ongoing",
    frequency: "Weekly",
    contributionAmount: 50000,
    nextDueDate: "15/04/2026",
    dailyInterest: "12.50%",
    startDate: "1st January, 2026",
    maturityDate: "31st December, 2026",
    transactions: [],
  },
  {
    id: "3",
    name: "Retirement Savings",
    balance: 9500,
    targetAmount: 50000,
    currency: "$",
    savingsProgress: 56.2,
    status: "ongoing",
    frequency: "Monthly",
    contributionAmount: 2000,
    nextDueDate: "01/05/2026",
    dailyInterest: "8.25%",
    startDate: "15th June, 2025",
    maturityDate: "15th June, 2030",
    transactions: [],
  },
];
