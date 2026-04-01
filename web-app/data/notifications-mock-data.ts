export type NotificationCategoryId =
  | "general"
  | "investments"
  | "savings"
  | "wallet";

export interface NotificationItem {
  id: string;
  category: NotificationCategoryId;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
}

export const NOTIFICATION_CATEGORIES: {
  id: NotificationCategoryId;
  label: string;
}[] = [
  { id: "general", label: "General" },
  { id: "investments", label: "Investments" },
  { id: "savings", label: "Savings" },
  { id: "wallet", label: "Wallet" },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n-wallet-1",
    category: "wallet",
    title: "Wallet Created!",
    body: "Your NGN wallet has been successfully created. All successful NGN payments will now be recorded in your wallet and be available for withdrawal the next day.",
    timeLabel: "2:45pm",
    read: false,
  },
  {
    id: "n-inv-1",
    category: "investments",
    title: "Trade executed",
    body: "Your order for 100 units of JAIZBANK was filled at ₦45.09.",
    timeLabel: "10:12am",
    read: true,
  },
  {
    id: "n-gen-1",
    category: "general",
    title: "Welcome to Meristem",
    body: "Explore stocks, savings, and wallet features from your dashboard.",
    timeLabel: "Yesterday",
    read: true,
  },
];
