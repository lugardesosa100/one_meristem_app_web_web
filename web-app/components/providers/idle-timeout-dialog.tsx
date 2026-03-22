"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  getSubsidiaryFromPath,
  SUBSIDIARY_CONFIGS,
} from "@/lib/config/subsidiaries";
import { LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

interface IdleTimeoutDialogProps {
  open: boolean;
  countdown: number;
  totalSeconds?: number;
  onStayLoggedIn: () => void;
  onLogout: () => void;
}

function CountdownRing({
  countdown,
  totalSeconds,
  primaryColor,
}: {
  countdown: number;
  totalSeconds: number;
  primaryColor: string;
}) {
  const progress = countdown / totalSeconds;
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative flex size-32 items-center justify-center">
      <svg className="absolute size-full -rotate-90" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-meristem-grey-100 dark:text-meristem-grey-800"
        />
        <motion.circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke={primaryColor}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={countdown}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ color: primaryColor }}
            className="text-4xl font-semibold tabular-nums"
          >
            {countdown}
          </motion.span>
        </AnimatePresence>
        <span className="text-xs text-meristem-grey-500 dark:text-meristem-grey-400">
          seconds
        </span>
      </div>
    </div>
  );
}

export function IdleTimeoutDialog({
  open,
  countdown,
  totalSeconds = 30,
  onStayLoggedIn,
  onLogout,
}: IdleTimeoutDialogProps) {
  const pathname = usePathname();

  const colors = useMemo(() => {
    const subsidiaryId = getSubsidiaryFromPath(pathname);
    if (subsidiaryId) {
      return SUBSIDIARY_CONFIGS[subsidiaryId].colors;
    }
    return SUBSIDIARY_CONFIGS.msbl.colors;
  }, [pathname]);

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-[340px] gap-0 overflow-hidden rounded-2xl p-0 shadow-2xl dark:bg-dark-800">
        <div
          className="relative overflow-hidden px-6 pb-14 pt-8"
          style={{
            background: `linear-gradient(to bottom right, ${colors.primary}, ${colors.primaryDark})`,
          }}
        >
          <div className="absolute -right-8 -top-8 size-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -left-8 size-40 rounded-full bg-white/5" />

          <div className="relative text-center">
            <h3 className="text-lg font-semibold text-white">
              Session Timeout
            </h3>
            <p className="mt-1 text-sm text-white/80">
              You&apos;ve been inactive for a while
            </p>
          </div>
        </div>

        <div className="relative -mt-10 flex flex-col items-center px-6 pb-6">
          <div className="rounded-full bg-white p-2 shadow-lg dark:bg-dark-800">
            <CountdownRing
              countdown={countdown}
              totalSeconds={totalSeconds}
              primaryColor={colors.primary}
            />
          </div>

          <AlertDialogHeader className="mt-4 text-center sm:text-center">
            <AlertDialogTitle className="text-base font-medium text-meristem-grey-900 dark:text-white">
              Logging out soon
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
              For your security, you&apos;ll be logged out automatically.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-6 w-full flex-col gap-2 sm:flex-col">
            <Button
              onClick={onStayLoggedIn}
              style={{
                backgroundColor: colors.primary,
                boxShadow: `0 10px 15px -3px ${colors.primary}40`,
              }}
              className="h-11 w-full rounded-xl text-sm font-medium text-white transition-all hover:opacity-90 hover:shadow-xl"
            >
              Stay Logged In
            </Button>
            <Button
              variant="ghost"
              onClick={onLogout}
              className="h-10 w-full gap-2 rounded-xl text-sm font-normal text-meristem-grey-500 hover:bg-meristem-grey-100 hover:text-meristem-grey-700 dark:text-meristem-grey-400 dark:hover:bg-meristem-grey-800 dark:hover:text-meristem-grey-200"
            >
              <LogOut className="size-4" />
              Logout Now
            </Button>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
