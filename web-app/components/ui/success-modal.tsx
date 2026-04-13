"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SuccessModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description: string;
  buttonText?: string;
  onContinue: () => void;
}

export function SuccessModal({
  open,
  onOpenChange,
  title = "Congratulations",
  description,
  buttonText = "Continue",
  onContinue,
}: SuccessModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="text-center sm:max-w-[596px] pt-20 pb-14 px-12 gap-8 rounded-[28px]">
        <DialogHeader className="items-center gap-4">
          <Image
            src="/svgs/success-cone.svg"
            alt="Success"
            width={100}
            height={100}
          />
          <DialogTitle className="text-xl font-semibold text-meristem-grey-650 dark:text-dark-50">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm text-meristem-grey-200 dark:text-meristem-grey-300">
            {description}
          </DialogDescription>
        </DialogHeader>
        <Button
          onClick={onContinue}
          className="w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 h-12"
        >
          {buttonText}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
