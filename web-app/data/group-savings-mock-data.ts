/* ── Mock data for group savings ── */

export interface GroupSavingsMember {
  id: string;
  name: string;
  avatar?: string;
  amount: number;
  currency: string;
  progress: number;
}

export interface GroupSavingsTransaction {
  id: string;
  description: string;
  date: string;
  amount: number;
  currency: string;
  status: "Successful" | "Failed" | "Pending";
  type: "credit" | "debit";
}

export interface GroupSavingsPlan {
  id: string;
  name: string;
  emoji: string;
  balance: number;
  targetAmount: number;
  currency: string;
  savingsProgress: number;
  status: "ongoing" | "completed";
  timeToTarget: string;
  memberCount: number;
  maxMembers: number;
  frequency: string;
  contributionAmount: number;
  nextDueDate: string;
  interestRate: string;
  startDate: string;
  maturityDate: string;
  members: GroupSavingsMember[];
  transactions: GroupSavingsTransaction[];
}

export const groupSavingsSummary = {
  totalBalance: 45200980.5,
  gain: 4293.3,
  gainPeriod: "10 days",
  interestRate: "12% P.A",
};

export const groupSavingsPlans: GroupSavingsPlan[] = [
  {
    id: "1",
    name: "Abisola's Group Travel Plan",
    emoji: "🏠",
    balance: 30000000,
    targetAmount: 50000000,
    currency: "₦",
    savingsProgress: 60,
    status: "ongoing",
    timeToTarget: "30 Days",
    memberCount: 15,
    maxMembers: 15,
    frequency: "Monthly",
    contributionAmount: 2000000,
    nextDueDate: "12/05/2026",
    interestRate: "12% P.A",
    startDate: "1st January, 2026",
    maturityDate: "31st December, 2026",
    members: [
      { id: "m1", name: "Imeh E.", amount: 12500, currency: "₦", progress: 60 },
      { id: "m2", name: "Shadrach N.", amount: 19000, currency: "₦", progress: 35 },
      { id: "m3", name: "Moses A.", amount: 20500, currency: "₦", progress: 100 },
      { id: "m4", name: "Ignatius L.", amount: 16000, currency: "₦", progress: 27 },
      { id: "m5", name: "Benedicta N.", amount: 11200, currency: "₦", progress: 10 },
      { id: "m6", name: "Saviour Z.", amount: 16000, currency: "₦", progress: 37 },
      { id: "m7", name: "Toyosi O.", amount: 16000, currency: "₦", progress: 27 },
      { id: "m8", name: "Damilola R.", amount: 18500, currency: "₦", progress: 22 },
      { id: "m9", name: "Abisola T.", amount: 20000, currency: "₦", progress: 45 },
      { id: "m10", name: "Tunde K.", amount: 14000, currency: "₦", progress: 18 },
      { id: "m11", name: "Chioma O.", amount: 17500, currency: "₦", progress: 30 },
      { id: "m12", name: "Femi A.", amount: 15800, currency: "₦", progress: 25 },
    ],
    transactions: [
      {
        id: "t1",
        description: "Group Contribution",
        date: "March 26, 2026",
        amount: 2000000,
        currency: "₦",
        status: "Successful",
        type: "credit",
      },
      {
        id: "t2",
        description: "Group Contribution",
        date: "February 26, 2026",
        amount: 2000000,
        currency: "₦",
        status: "Successful",
        type: "credit",
      },
      {
        id: "t3",
        description: "Interest Payout",
        date: "February 1, 2026",
        amount: 15000,
        currency: "₦",
        status: "Successful",
        type: "credit",
      },
    ],
  },
  {
    id: "2",
    name: "2026 Car Purchase",
    emoji: "🏎️",
    balance: 15200980.5,
    targetAmount: 25000000,
    currency: "₦",
    savingsProgress: 60.8,
    status: "ongoing",
    timeToTarget: "22 Days",
    memberCount: 8,
    maxMembers: 20,
    frequency: "Weekly",
    contributionAmount: 500000,
    nextDueDate: "20/04/2026",
    interestRate: "12% P.A",
    startDate: "15th February, 2026",
    maturityDate: "15th August, 2026",
    members: [
      { id: "m1", name: "Adewale B.", amount: 25000, currency: "₦", progress: 50 },
      { id: "m2", name: "Funke O.", amount: 18000, currency: "₦", progress: 36 },
      { id: "m3", name: "Chidi N.", amount: 22000, currency: "₦", progress: 44 },
      { id: "m4", name: "Bola S.", amount: 15000, currency: "₦", progress: 30 },
      { id: "m5", name: "Yemi D.", amount: 20000, currency: "₦", progress: 40 },
      { id: "m6", name: "Kemi A.", amount: 12000, currency: "₦", progress: 24 },
      { id: "m7", name: "Segun T.", amount: 28000, currency: "₦", progress: 56 },
      { id: "m8", name: "Ngozi E.", amount: 16500, currency: "₦", progress: 33 },
    ],
    transactions: [
      {
        id: "t1",
        description: "Group Contribution",
        date: "April 6, 2026",
        amount: 500000,
        currency: "₦",
        status: "Successful",
        type: "credit",
      },
    ],
  },
];
