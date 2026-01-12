"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  FileText,
  ScrollText,
  GraduationCap,
  UserSearch,
  MoreVertical,
} from "lucide-react";
import {
  contentFadeIn,
  staggerChildren,
  sectionFadeIn,
} from "@/components/dashboard/animation-variants";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export type EstateToolType =
  | "simple_will"
  | "comprehensive_will"
  | "private_trusts"
  | "nominated_fund";

export interface ActivePlan {
  id: string;
  name: string;
  signedTrusts: number;
  dateOpened: string;
}

const estateTools = [
  {
    id: "simple_will" as EstateToolType,
    name: "Simple Will",
    icon: FileText,
  },
  {
    id: "comprehensive_will" as EstateToolType,
    name: "Comprehensive Will",
    icon: ScrollText,
  },
  {
    id: "private_trusts" as EstateToolType,
    name: "Private Trusts",
    icon: GraduationCap,
  },
  {
    id: "nominated_fund" as EstateToolType,
    name: "Nominated Fund",
    icon: UserSearch,
  },
];

// Mock data - replace with actual data from API
const mockActivePlans: ActivePlan[] = [
  {
    id: "1",
    name: "Personal Will",
    signedTrusts: 2,
    dateOpened: "02.08.22",
  },
  {
    id: "2",
    name: "Comprehensive Will",
    signedTrusts: 2,
    dateOpened: "02.08.22",
  },
  {
    id: "3",
    name: "Comprehensive Will",
    signedTrusts: 1,
    dateOpened: "15.09.22",
  },
  {
    id: "4",
    name: "Testamentary Trust",
    signedTrusts: 2,
    dateOpened: "02.08.22",
  },
  {
    id: "5",
    name: "Private Trust",
    signedTrusts: 2,
    dateOpened: "02.08.22",
  },
  {
    id: "6",
    name: "Private Trust",
    signedTrusts: 3,
    dateOpened: "28.11.22",
  },
];

export function EstateToolsContent() {
  const router = useRouter();
  const [activePlans] = useState<ActivePlan[]>(mockActivePlans);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDark = mounted && resolvedTheme === "dark";

  const handleToolClick = (toolId: EstateToolType) => {
    // Navigate to tool creation/management page
    if (toolId === "simple_will") {
      router.push("/trustees/estate-tools/simple-will");
    }
    // Add other tool navigation here
  };

  return (
    <motion.div
      className="space-y-8"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      {/* Estate Tools Section */}
      <motion.div variants={contentFadeIn} className="space-y-4">
        <h2 className="text-xl font-semibold text-meristem-grey-700 dark:text-white">
          Estate Tools
        </h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {estateTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <motion.button
                key={tool.id}
                variants={sectionFadeIn}
                custom={index}
                onClick={() => handleToolClick(tool.id)}
                className="group text-left"
              >
                <div className="flex h-full items-center gap-3 rounded-lg border border-meristem-grey-150 bg-white p-4 transition-all dark:border-dark-500 dark:bg-dark-750">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mtl-blue-100 text-mtl-blue dark:bg-[#0F0E0F] dark:text-mtl-blue-300">
                    <Icon className="size-5" />
                  </div>
                  <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                    {tool.name}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Active Plans Section */}
      <motion.div variants={contentFadeIn} className="space-y-0">
        <div
          className="rounded-t-[8px] border-b bg-white pb-4 pl-5 pt-3 dark:border-dark-400 dark:bg-dark-500"
          style={{
            boxShadow: "0px 0px 4px 0px #1010101A",
          }}
        >
          <h2 className="text-xl font-semibold text-meristem-grey-700 dark:text-white">
            Active Plans
          </h2>
        </div>
        {activePlans.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activePlans.map((plan, index) => (
              <motion.div key={plan.id} variants={sectionFadeIn} custom={index}>
                <div
                  className="p-5 dark:border-dark-500 dark:bg-dark-850"
                  style={{
                    boxShadow: "0px 0px 4px 0px #1010101A",
                    ...(isDark && {
                      border: "1px solid #2C2C2C",
                    }),
                  }}
                >
                  <div className="flex items-start justify-between">
                    <h3 className="text-lg font-semibold text-meristem-grey-700 dark:text-meristem-purple-50">
                      {plan.name}
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0 text-meristem-grey-400 hover:text-meristem-grey-700 dark:text-meristem-purple-50 dark:hover:text-meristem-purple-50"
                    >
                      <MoreVertical className="size-4" />
                      <span className="sr-only">More options</span>
                    </Button>
                  </div>
                  <div className="mt-4 flex items-end justify-between border-t border-meristem-grey-150 pt-4 dark:border-dark-300">
                    <div>
                      <p className="text-2xl font-semibold text-meristem-grey-700 dark:text-meristem-purple-50">
                        {plan.signedTrusts}
                      </p>
                      <p className="mt-1 text-sm text-meristem-grey-500 dark:text-meristem-purple-50">
                        Signed Trusts
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-meristem-grey-700 dark:text-meristem-purple-50">
                        {plan.dateOpened}
                      </p>
                      <p className="mt-1 text-xs text-meristem-grey-500 dark:text-meristem-purple-50">
                        Date Opened
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div
            className="rounded-2xl border p-12"
            style={{
              backgroundColor: isDark ? "#1A1A1A" : "#FBFBFB",
              borderColor: isDark ? "#2C2C2C" : "rgba(199, 202, 207, 0.7)",
              boxShadow: "0px 3px 7px 0px #9393931A",
            }}
          >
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
    </motion.div>
  );
}
