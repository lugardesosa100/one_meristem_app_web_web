"use client";

import { motion } from "motion/react";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import {
  Shield,
  FileText,
  Users,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

const estateData = {
  totalAssets: "₦150,000,000.00",
  trusts: 3,
  beneficiaries: 8,
};

const trustOverview = [
  {
    name: "Family Trust",
    status: "Active",
    value: "₦80,000,000.00",
    beneficiaries: 4,
  },
  {
    name: "Education Trust",
    status: "Active",
    value: "₦45,000,000.00",
    beneficiaries: 2,
  },
  {
    name: "Charitable Trust",
    status: "Pending",
    value: "₦25,000,000.00",
    beneficiaries: 2,
  },
];

export function TrusteesHomeContent() {
  const { subsidiary } = useSubsidiary();

  return (
    <div className="space-y-6">
      <motion.div
        className="rounded-2xl bg-gradient-to-r from-[var(--subsidiary-primary)] to-[var(--subsidiary-primary-dark)] p-6 text-white shadow-lg lg:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="text-sm font-medium opacity-90">Total Estate Value</p>
        <h2 className="mt-2 text-3xl font-bold lg:text-4xl">
          {estateData.totalAssets}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Shield className="size-5 opacity-75" />
            <span>{estateData.trusts} Active Trusts</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="size-5 opacity-75" />
            <span>{estateData.beneficiaries} Beneficiaries</span>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Documents", value: "12", icon: FileText },
          { label: "Pending Actions", value: "2", icon: AlertCircle },
          { label: "Completed Tasks", value: "28", icon: CheckCircle2 },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="rounded-xl bg-white p-5 shadow-sm dark:bg-meristem-grey-900"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * (index + 1) }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                    {stat.label}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-meristem-grey-800 dark:text-white">
                    {stat.value}
                  </h3>
                </div>
                <div
                  className="rounded-lg p-2"
                  style={{ backgroundColor: "var(--subsidiary-accent)" }}
                >
                  <Icon
                    className="size-5"
                    style={{ color: "var(--subsidiary-primary)" }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Your Trusts
        </h3>
        <div className="mt-4 space-y-4">
          {trustOverview.map((trust, index) => (
            <motion.div
              key={trust.name}
              className="flex flex-col gap-3 rounded-lg border border-meristem-grey-100 p-4 dark:border-meristem-grey-800 sm:flex-row sm:items-center sm:justify-between"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 * (index + 1) }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="rounded-lg p-2.5"
                  style={{ backgroundColor: "var(--subsidiary-accent)" }}
                >
                  <Shield
                    className="size-5"
                    style={{ color: "var(--subsidiary-primary)" }}
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-meristem-grey-800 dark:text-white">
                      {trust.name}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                        trust.status === "Active"
                          ? "bg-msbl-green-50 text-msbl-green dark:bg-msbl-green/20"
                          : "bg-warning-50 text-warning dark:bg-warning/20"
                      }`}
                    >
                      {trust.status === "Active" ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <Clock className="size-3" />
                      )}
                      {trust.status}
                    </span>
                  </div>
                  <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                    {trust.beneficiaries} beneficiaries
                  </p>
                </div>
              </div>
              <p
                className="text-lg font-semibold"
                style={{ color: "var(--subsidiary-primary)" }}
              >
                {trust.value}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Quick Actions
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {["Create Trust", "Add Beneficiary", "Upload Document", "Request Statement"].map(
            (action) => (
              <button
                key={action}
                className="rounded-lg border border-meristem-grey-200 px-4 py-3 text-sm font-medium text-meristem-grey-700 transition-all hover:border-[var(--subsidiary-primary)] hover:text-[var(--subsidiary-primary)] dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-[var(--subsidiary-primary)]"
              >
                {action}
              </button>
            )
          )}
        </div>
      </motion.div>
    </div>
  );
}

