"use client";

import { UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DependentsEmptyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddDependent: () => void;
}

export function DependentsEmptyDialog({
  open,
  onOpenChange,
  onAddDependent,
}: DependentsEmptyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-[28px] border-meristem-grey-150 px-6 py-8 sm:max-w-[520px] sm:px-10">
        <DialogHeader className="items-center gap-4 text-center">
          <div className="flex size-18 items-center justify-center rounded-full bg-[#eaf8f2] text-[#15803d]">
            <UsersRound className="size-8" />
          </div>
          <DialogTitle className="text-2xl font-medium text-meristem-grey-700 dark:text-dark-50">
            Add a dependent
          </DialogTitle>
          <DialogDescription className="max-w-sm text-sm leading-6 text-meristem-grey-400 dark:text-meristem-grey-300">
            You do not have any dependent profiles yet. Add a dependent to start tracking their portfolio and investments from one place.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-xl border-meristem-grey-200 px-6"
            onClick={() => onOpenChange(false)}
          >
            Maybe later
          </Button>
          <Button
            type="button"
            className="h-12 rounded-xl bg-[#15803d] px-6 text-white hover:bg-[#166534]"
            onClick={onAddDependent}
          >
            Add Dependent
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}