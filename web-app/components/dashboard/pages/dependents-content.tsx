"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { CirclePlus, Eye } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InvestmentsSideDialog } from "@/components/dashboard/wealth/investments-side-dialog";
import { DependentProfileFormDialog } from "@/components/dashboard/dependent-profile-side-dialog";
import { useUserProfile } from "@/hooks/use-user";
import { useDependentInvestments } from "@/hooks/use-wealth";
import type { DependentProfile } from "@/lib/api/user";

const CURRENCY_OPTIONS = [
  { code: "NGN", flag: "/svgs/nigeria-flag-icon.svg" },
  { code: "USD", flag: "/svgs/usa-flag-icon.svg" },
  { code: "GBP", flag: "/svgs/britain-flag-icon.svg" },
];

interface DependentProfileViewModel {
  id: string;
  customerId: string;
  label: string;
  fullName: string;
  portfolioBalance: string;
  dailyChange: string;
}

function mapDependentProfile(dependent: DependentProfile, index: number): DependentProfileViewModel {
  const fullName = [dependent.firstName, dependent.middleName, dependent.lastName]
    .filter(Boolean)
    .join(" ");

  return {
    id: String(dependent.id),
    customerId: dependent.customerId,
    label: `Dependent ${index + 1}`,
    fullName,
    portfolioBalance: "0.00",
    dailyChange: "+N0.00 today",
  };
}

function DependentBalanceCard({
  dependent,
  onViewInvestmentsClick,
  onInvestClick,
}: {
  dependent: DependentProfileViewModel;
  onViewInvestmentsClick: () => void;
  onInvestClick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl border-2 border-meristem-grey-150 bg-neutral-250 p-0 shadow-[0_4px_20px_rgba(8,15,52,0.04)] dark:border-dark-400 dark:bg-dark-700 sm:p-2"
    >
      <div className="rounded-[18px] border border-meristem-grey-150 bg-white p-4 dark:border-dark-400 dark:bg-dark-700 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2 sm:gap-3">
          <p className="whitespace-nowrap text-xs font-normal text-meristem-grey-500 dark:text-dark-200 sm:text-sm">
            Portfolio Balance
          </p>
          <div className="flex items-center gap-1">
            {CURRENCY_OPTIONS.map((option) => (
              <div
                key={option.code}
                className="flex items-center gap-1 rounded-full border border-meristem-grey-150 px-1.5 py-1 text-[10px] text-meristem-grey-425 dark:border-dark-300 dark:text-dark-200 sm:px-2 sm:text-[11px]"
              >
                <Image
                  src={option.flag}
                  alt={option.code}
                  width={14}
                  height={14}
                  className="rounded-full"
                />
                {option.code}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-2 flex items-center gap-2 text-meristem-grey-650 dark:text-dark-50">
          <span className="text-[26px] font-semibold tracking-tight sm:text-[34px]">
            ₦ {dependent.portfolioBalance}
          </span>
          <Eye className="size-5 text-meristem-grey-250" />
        </div>

        <div className="mb-4 flex items-center gap-1 text-sm font-normal text-meristem-red-100 dark:text-dark-300">
          <Image src="/svgs/down-vector.svg" alt="change" width={12} height={8} />
          <span>{dependent.dailyChange}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-xl bg-meristem-grey-75 border-meristem-grey-175 px-2 text-[11px] font-medium whitespace-nowrap text-meristem-grey-650 hover:bg-meristem-grey-75 dark:border-dark-300 dark:text-dark-100 sm:h-12 sm:text-sm"
            onClick={onViewInvestmentsClick}
          >
            Current Investments
          </Button>
          <Button
            type="button"
            className="h-10 rounded-xl px-2 text-xs font-medium whitespace-nowrap text-white hover:bg-[#16171a] sm:h-12 sm:text-base"
            onClick={onInvestClick}
          >
            Invest
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export function DependentsContent() {
  const router = useRouter();
  const { data, isLoading } = useUserProfile();
  const [selectedDependentCustomerId, setSelectedDependentCustomerId] = useState<string | null>(null);
  const [investmentsDialogOpen, setInvestmentsDialogOpen] = useState(false);
  const [createDependentOpen, setCreateDependentOpen] = useState(false);

  const dependents = useMemo(
    () => data?.data.dependents.map(mapDependentProfile) ?? [],
    [data],
  );

  // Fetch investments for the selected dependent
  const { data: dependentInvestmentsResponse } = useDependentInvestments(selectedDependentCustomerId);

  const dependentInvestments = useMemo(
    () => dependentInvestmentsResponse?.data ?? [],
    [dependentInvestmentsResponse],
  );

  const handleViewInvestmentsClick = (dependent: DependentProfileViewModel) => {
    setSelectedDependentCustomerId(dependent.customerId);
    setInvestmentsDialogOpen(true);
  };

  const handleInvestClick = (dependent: DependentProfileViewModel) => {
    router.push(
      `/mwml/invest?dependentCustomerId=${encodeURIComponent(dependent.customerId)}`,
    );
  };

  return (
    <div className="space-y-7">
      <div className="flex w-full items-center justify-between gap-4 lg:w-1/2">
        <h1 className="text-sm font-normal text-meristem-grey-700 dark:text-dark-50 sm:text-lg">
          Dependent Profiles
        </h1>
        <Button
          type="button"
          className="h-9 rounded-xl bg-msbl-green-850 px-4 has-[>svg]:px-4 text-xs font-normal text-white hover:bg-[#166534] sm:h-12 sm:px-8 sm:has-[>svg]:px-8 sm:text-sm"
          onClick={() => setCreateDependentOpen(true)}
        >
          <CirclePlus size={24} strokeWidth={1.5} />
          Add Dependent
        </Button>
      </div>

      <div className="space-y-8">
        {dependents.map((dependent, index) => (
          <motion.section
            key={dependent.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
            className="space-y-3"
          >
            <h2 className="text-base font-normal text-meristem-grey-425 dark:text-dark-100">
              {dependent.fullName || dependent.label}
            </h2>

            <div className="w-full lg:w-1/2">
              <DependentBalanceCard
                dependent={dependent}
                onViewInvestmentsClick={() => handleViewInvestmentsClick(dependent)}
                onInvestClick={() => handleInvestClick(dependent)}
              />
            </div>
          </motion.section>
        ))}

        {!isLoading && dependents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-meristem-grey-200 bg-white p-8 text-center dark:border-dark-300 dark:bg-dark-700">
            <p className="text-sm text-meristem-grey-425 dark:text-dark-100">
              No dependent profiles found yet.
            </p>
          </div>
        ) : null}
      </div>

      <InvestmentsSideDialog
        open={investmentsDialogOpen}
        onOpenChange={setInvestmentsDialogOpen}
        investments={dependentInvestments}
      />

      <DependentProfileFormDialog
        open={createDependentOpen}
        onOpenChange={setCreateDependentOpen}
        onCreated={() => {
          toast.success("Dependent profile created successfully.");
          setSelectedDependentCustomerId(null);
        }}
      />
    </div>
  );
}