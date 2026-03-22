"use client";

import { useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Eye, EyeOff, Plus } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  contentFadeIn,
  staggerChildren,
  transactionRowVariant,
} from "@/components/dashboard/animation-variants";

const emptySubscribe = () => () => {};
import {
  currencies,
  assetDataByCurrency,
  AddAssetDialog,
  CurrencySelect,
  type CurrencyCode,
} from "@/components/dashboard/trustees";

const beneficiaries = [
  {
    id: "1",
    name: "Bianca N.",
    initial: "B",
    color: "#fbb255",
    bgLight: "#FFF6E6",
    bgDark: "#523A0E",
    borderLight: "rgba(255, 165, 0, 0.3)",
    borderDark: "rgba(255, 165, 0, 0.7)",
  },
  {
    id: "2",
    name: "Tobias N.",
    initial: "T",
    color: "#28b67a",
    bgLight: "#EAF8F2",
    bgDark: "#093623",
    borderLight: "rgba(40, 182, 122, 0.3)",
    borderDark: "rgba(40, 182, 122, 0.7)",
  },
  {
    id: "3",
    name: "Favour S.",
    initial: "F",
    color: "#e87a5d",
    bgLight: "#FFE6E6",
    bgDark: "#4F2D2D",
    borderLight: "rgba(255, 0, 0, 0.3)",
    borderDark: "rgba(255, 0, 0, 0.7)",
  },
  {
    id: "4",
    name: "Favour S.",
    initial: "F",
    color: "#9253a1",
    bgLight: "#F4EEF6",
    bgDark: "#3D2847",
    borderLight: "rgba(146, 83, 161, 0.3)",
    borderDark: "rgba(146, 83, 161, 0.7)",
  },
];

type ActivityStatus = "success" | "failed" | "pending";

interface Activity {
  id: string;
  date: Date;
  description: string;
  status: ActivityStatus;
}

const recentActivities: Activity[] = [
  {
    id: "1",
    date: new Date("2025-04-22T03:24:00"),
    description: "Real estate asset revalued",
    status: "success",
  },
  {
    id: "2",
    date: new Date("2025-04-19T18:49:00"),
    description: "Trustee switch request submitted",
    status: "failed",
  },
  {
    id: "3",
    date: new Date("2025-04-22T03:24:00"),
    description: "₦500,000 added to Living Trust",
    status: "pending",
  },
  {
    id: "4",
    date: new Date("2025-04-19T18:49:00"),
    description: "Will uploaded for Testamentary Trust",
    status: "failed",
  },
];

const statusConfig: Record<
  ActivityStatus,
  { label: string; className: string }
> = {
  success: {
    label: "Success",
    className:
      "bg-msbl-green-50 text-msbl-green border-msbl-green/20 dark:bg-msbl-green/20 dark:text-msbl-green-100",
  },
  failed: {
    label: "Failed",
    className:
      "bg-error-50 text-error border-error/20 dark:bg-error/20 dark:text-error-200",
  },
  pending: {
    label: "Pending",
    className:
      "bg-warning-50 text-warning border-warning/20 dark:bg-warning/20 dark:text-warning-200",
  },
};

function StatusBadge({ status }: { status: ActivityStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${config.className}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}

export function TrusteesHomeContent() {
  const [isBalanceVisible, setIsBalanceVisible] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [isAddAssetDialogOpen, setIsAddAssetDialogOpen] = useState(false);

  const currentCurrencyData = assetDataByCurrency[currency];
  const currentCurrency = currencies.find((c) => c.code === currency);

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const maskedBalance = "••••••";

  return (
    <>
      <motion.div
        className="space-y-6"
        initial="initial"
        animate="animate"
        variants={staggerChildren}
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-6">
            <motion.div variants={contentFadeIn} className="space-y-4">
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">
                Overview
              </h2>
              <OverviewCard
                isBalanceVisible={isBalanceVisible}
                setIsBalanceVisible={setIsBalanceVisible}
                currency={currency}
                setCurrency={setCurrency}
                currentCurrencyData={currentCurrencyData}
                currentCurrencySymbol={currentCurrency?.symbol || "₦"}
                formatBalance={formatBalance}
                maskedBalance={maskedBalance}
                onAddAsset={() => setIsAddAssetDialogOpen(true)}
              />
            </motion.div>

            <motion.div variants={contentFadeIn} className="space-y-4">
              <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">
                Beneficiaries
              </h2>
              <BeneficiariesCard beneficiaries={beneficiaries} />
            </motion.div>
          </div>

          <motion.div
            variants={contentFadeIn}
            className="hidden space-y-4 lg:block"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-medium text-meristem-grey-700 dark:text-white">
                Recent Activities 🚀
              </h2>
              <button className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-meristem-grey-700 dark:text-meristem-grey-400 dark:hover:text-white">
                View All
              </button>
            </div>
            <RecentActivitiesTable activities={recentActivities} />
          </motion.div>
        </div>

        <motion.div variants={contentFadeIn} className="lg:hidden">
          <RecentActivitiesList activities={recentActivities} />
        </motion.div>
      </motion.div>

      <AddAssetDialog
        open={isAddAssetDialogOpen}
        onOpenChange={setIsAddAssetDialogOpen}
      />
    </>
  );
}

interface OverviewCardProps {
  isBalanceVisible: boolean;
  setIsBalanceVisible: (visible: boolean) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  currentCurrencyData: typeof assetDataByCurrency.NGN;
  currentCurrencySymbol: string;
  formatBalance: (amount: number) => string;
  maskedBalance: string;
  onAddAsset: () => void;
}

function OverviewCard({
  isBalanceVisible,
  setIsBalanceVisible,
  currency,
  setCurrency,
  currentCurrencyData,
  currentCurrencySymbol,
  formatBalance,
  maskedBalance,
  onAddAsset,
}: OverviewCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#EEF4FA] shadow-sm dark:bg-[#3B5E8F]">
      <div
        className="absolute inset-0 opacity-70 dark:opacity-20"
        style={{
          backgroundImage: `url('/images/trustee-portfolio-backgound-image.svg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="relative p-5 lg:p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-meristem-grey-600 dark:text-white/90">
              Total Asset Value in
            </span>
            <CurrencySelect
              value={currency}
              onChange={setCurrency}
              className="text-mtl-blue dark:text-white"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold text-meristem-grey-700 dark:text-white lg:text-3xl">
              {currentCurrencySymbol}
            </span>
            {isBalanceVisible ? (
              <span className="text-2xl font-semibold text-meristem-grey-700 dark:text-white lg:text-3xl">
                {formatBalance(currentCurrencyData.totalValue)}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-2xl text-meristem-grey-700 dark:text-white lg:text-3xl">
                {maskedBalance.split("").map((_, idx) => (
                  <span
                    key={idx}
                    className="inline-block size-2.5 rounded-full bg-meristem-grey-700 dark:bg-white"
                  />
                ))}
              </span>
            )}
            <button
              onClick={() => setIsBalanceVisible(!isBalanceVisible)}
              className="ml-1 text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-white/70 dark:hover:text-white"
              aria-label={isBalanceVisible ? "Hide balance" : "Show balance"}
            >
              {isBalanceVisible ? (
                <Eye className="size-5" />
              ) : (
                <EyeOff className="size-5" />
              )}
            </button>
          </div>

          <Button
            variant="outline"
            onClick={onAddAsset}
            className="h-10 gap-2 rounded-lg border-0 bg-white px-4 text-sm font-medium text-mtl-blue shadow-sm hover:bg-mtl-blue-50 hover:text-mtl-blue-400 dark:bg-white dark:text-mtl-blue dark:hover:bg-mtl-blue-50 dark:hover:text-mtl-blue-400"
          >
            <Plus className="size-4" />
            Add Assets
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-6 lg:mt-6">
          <div className="relative size-[140px] shrink-0 lg:size-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currentCurrencyData.allocation}
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="100%"
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={8}
                >
                  {currentCurrencyData.allocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-1 flex-col items-end justify-center space-y-3">
            {currentCurrencyData.allocation.map((item) => (
              <div key={item.name} className="flex items-center gap-3 text-sm">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="min-w-[120px] text-meristem-grey-600 dark:text-white/90">
                  {item.name}
                </span>
                <span className="min-w-[50px] text-right font-medium text-meristem-grey-600 dark:text-white">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface BeneficiariesCardProps {
  beneficiaries: typeof beneficiaries;
}

function BeneficiariesCard({ beneficiaries }: BeneficiariesCardProps) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="rounded-2xl border border-meristem-grey-150 bg-[#FBFBFB] p-5 dark:border-dark-400 dark:bg-dark-700 lg:p-6">
      <div className="flex items-start gap-4 overflow-x-auto lg:gap-6">
        <button className="flex shrink-0 flex-col items-center gap-2">
          <div className="flex size-14 items-center justify-center rounded-full border-2 border-dashed border-meristem-grey-300 text-meristem-grey-400 transition-colors hover:border-meristem-grey-400 hover:text-meristem-grey-600 dark:border-meristem-grey-600 dark:text-meristem-grey-500 dark:hover:border-meristem-grey-400 dark:hover:text-meristem-grey-300 lg:size-16">
            <Plus className="size-5" />
          </div>
          <span className="text-xs text-meristem-grey-500 dark:text-meristem-grey-400">
            Add
          </span>
        </button>

        {beneficiaries.map((beneficiary) => (
          <BeneficiaryAvatar
            key={beneficiary.id}
            beneficiary={beneficiary}
            isDark={isDark}
          />
        ))}
      </div>
    </div>
  );
}

interface BeneficiaryAvatarProps {
  beneficiary: (typeof beneficiaries)[number];
  isDark: boolean;
}

function BeneficiaryAvatar({ beneficiary, isDark }: BeneficiaryAvatarProps) {
  const backgroundColor = isDark ? beneficiary.bgDark : beneficiary.bgLight;
  const borderColor = isDark ? beneficiary.borderDark : beneficiary.borderLight;

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <div
        className="flex size-14 items-center justify-center rounded-full border-2 text-lg font-semibold lg:size-16"
        style={{
          backgroundColor,
          borderColor,
          color: beneficiary.color,
        }}
      >
        {beneficiary.initial}
      </div>
      <span className="max-w-[60px] truncate text-xs text-meristem-grey-600 dark:text-meristem-grey-300 lg:max-w-[70px]">
        {beneficiary.name}
      </span>
    </div>
  );
}

interface RecentActivitiesTableProps {
  activities: Activity[];
}

function RecentActivitiesTable({ activities }: RecentActivitiesTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-meristem-grey-900">
      <Table>
        <TableHeader>
          <TableRow className="border-meristem-grey-150 bg-[#EEF4FA] hover:bg-[#EEF4FA] dark:border-dark-300 dark:bg-dark-450 dark:hover:bg-dark-450">
            <TableHead className="px-5 py-3 text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              Date
            </TableHead>
            <TableHead className="px-5 py-3 text-center text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              Description
            </TableHead>
            <TableHead className="px-5 py-3 text-right text-sm font-medium text-meristem-grey-600 dark:text-meristem-grey-300">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {activities.map((activity, index) => (
            <motion.tr
              key={activity.id}
              variants={transactionRowVariant}
              initial="initial"
              animate="animate"
              custom={index}
              className="border-meristem-grey-150 transition-colors hover:bg-mtl-blue-50 dark:border-dark-300 dark:hover:bg-mtl-blue-800/30"
            >
              <TableCell className="px-5 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                    {format(activity.date, "MMM d, yyyy")}
                  </span>
                  <span className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
                    {format(activity.date, "h:mm a")}
                  </span>
                </div>
              </TableCell>
              <TableCell className="px-5 py-4 text-center text-sm text-meristem-grey-600 dark:text-meristem-grey-200">
                {activity.description}
              </TableCell>
              <TableCell className="px-5 py-4 text-right">
                <StatusBadge status={activity.status} />
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

interface RecentActivitiesListProps {
  activities: Activity[];
}

function RecentActivitiesList({ activities }: RecentActivitiesListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-medium text-meristem-grey-700 dark:text-white">
          Recent Activities 🚀
        </h2>
        <button className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-meristem-grey-700 dark:text-meristem-grey-400 dark:hover:text-white">
          View All
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-meristem-grey-900">
        {activities.map((activity, index) => (
          <motion.div
            key={activity.id}
            variants={transactionRowVariant}
            initial="initial"
            animate="animate"
            custom={index}
            className={`flex items-center justify-between px-4 py-4 ${
              index !== activities.length - 1
                ? "border-b border-meristem-grey-150 dark:border-dark-300"
                : ""
            }`}
          >
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                {activity.description}
              </span>
              <span className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
                {format(activity.date, "MMM d, yyyy")} |{" "}
                {format(activity.date, "h:mm a")}
              </span>
            </div>
            <StatusBadge status={activity.status} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
