"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { FileText, ScrollText, GraduationCap, UserSearch } from "lucide-react";
import {
  contentFadeIn,
  staggerChildren,
  sectionFadeIn,
} from "@/components/dashboard/animation-variants";
import { WillApplicationFlow } from "@/components/dashboard/trustees/will-application-flow";

export type EstateToolType =
  | "simple_will"
  | "comprehensive_will"
  | "private_trusts"
  | "nominated_fund";

export interface ActivePlan {
  id: string;
  name: string;
  willId: string;
  status: "In Progress" | "Completed";
}

const estateTools = [
  {
    id: "simple_will" as EstateToolType,
    name: "Simple Will",
    description: "A Will from the comfort of your home in few minutes",
    icon: FileText,
  },
  {
    id: "comprehensive_will" as EstateToolType,
    name: "Comprehensive Will",
    description: "A Will that includes more assets classes",
    icon: ScrollText,
  },
  {
    id: "private_trusts" as EstateToolType,
    name: "Private Trusts",
    description: "Set up how to manage and distribute your assets",
    icon: GraduationCap,
  },
  {
    id: "nominated_fund" as EstateToolType,
    name: "Nominated Fund",
    description: "Choose a trustee to send funds for your beneficiary",
    icon: UserSearch,
  },
];

const mockActivePlans: ActivePlan[] = [
  { id: "1", name: "Jane Smith Probate", willId: "92837KH", status: "In Progress" },
  { id: "2", name: "Estate of Jane Smith", willId: "92837KH", status: "In Progress" },
];

const statusClassName: Record<ActivePlan["status"], string> = {
  "In Progress": "bg-msbl-green-25 text-msbl-green-75 dark:bg-msbl-green/10 dark:text-msbl-green",
  Completed: "bg-meristem-grey-100 text-meristem-grey-500 dark:bg-dark-600 dark:text-dark-200",
};

export function EstateToolsContent() {
  const [willFlow, setWillFlow] = useState<"simple" | "comprehensive" | null>(null);

  const handleToolClick = (toolId: EstateToolType) => {
    if (toolId === "simple_will") setWillFlow("simple");
    else if (toolId === "comprehensive_will") setWillFlow("comprehensive");
  };

  return (
    <motion.div
      className="space-y-8"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn} className="space-y-4">
        <h2 className="text-lg font-semibold text-meristem-grey-700 dark:text-white">Estate Tools</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {estateTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <motion.button
                key={tool.id}
                variants={sectionFadeIn}
                custom={index}
                onClick={() => handleToolClick(tool.id)}
                className="text-left"
              >
                <div className="flex h-full items-start gap-3 rounded-xl border border-meristem-grey-150 bg-white p-4 transition-colors hover:border-meristem-grey-300 dark:border-dark-500 dark:bg-dark-750 dark:hover:border-dark-300">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-meristem-grey-75 text-meristem-grey-600 dark:bg-dark-600 dark:text-dark-100">
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-normal text-meristem-grey-700 dark:text-white">{tool.name}</p>
                    <p className="mt-0.5 text-xs text-meristem-grey-400 dark:text-dark-200">
                      {tool.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-normal text-meristem-grey-700 dark:text-white">Active Plans</h2>
          <button className="text-sm font-normal text-meristem-grey-650 underline dark:text-msbl-green">
            View All
          </button>
        </div>

        {mockActivePlans.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {mockActivePlans.map((plan, index) => (
              <motion.div
                key={plan.id}
                variants={sectionFadeIn}
                custom={index}
                className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-medium text-meristem-grey-700 dark:text-white">
                      {plan.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-meristem-grey-425 dark:text-dark-200">
                      Will ID: <span className="text-dark-750">{plan.willId}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-meristem-grey-400 dark:text-dark-200">Status</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClassName[plan.status]}`}
                    >
                      {plan.status}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-4 h-10 w-full rounded-lg border border-meristem-grey-150 text-sm font-medium text-meristem-grey-700 transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:text-white dark:hover:bg-dark-600"
                >
                  View Details
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-meristem-grey-150 bg-meristem-grey-75 p-12 dark:border-dark-500 dark:bg-dark-700">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-xl font-semibold text-meristem-grey-700 dark:text-white">
                Nothing here yet
              </h3>
              <p className="mt-2 text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                This is where your estate plans and trusts will be listed once
                you create them
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {willFlow && (
        <WillApplicationFlow variant={willFlow} open={!!willFlow} onOpenChange={(open) => !open && setWillFlow(null)} />
      )}
    </motion.div>
  );
}
