"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

function SideDialog({ open, onOpenChange, children }: SideDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}

interface SideDialogContentProps {
  children: React.ReactNode;
  className?: string;
  side?: "left" | "right";
}

function SideDialogContent({
  children,
  className,
  side = "right",
}: SideDialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        )}
      />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-50 flex flex-col border-0 outline-none bg-white shadow-xl transition ease-in-out dark:bg-dark-800",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=open]:duration-300 data-[state=closed]:duration-300",
          // Mobile: centered card with all corners rounded
          "inset-4 h-auto max-h-[calc(100vh-2rem)] rounded-[24px]",
          "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          // Desktop: side panel
          side === "right" &&
            "sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-full sm:w-full sm:max-w-md sm:rounded-none sm:rounded-tl-[32px] sm:data-[state=open]:fade-in-0 sm:data-[state=open]:zoom-in-100 sm:data-[state=open]:slide-in-from-right sm:data-[state=closed]:fade-out-0 sm:data-[state=closed]:zoom-out-100 sm:data-[state=closed]:slide-out-to-right",
          side === "left" &&
            "sm:inset-y-0 sm:right-auto sm:left-0 sm:h-full sm:max-h-full sm:w-full sm:max-w-md sm:rounded-none sm:rounded-tr-[32px] sm:data-[state=open]:fade-in-0 sm:data-[state=open]:zoom-in-100 sm:data-[state=open]:slide-in-from-left sm:data-[state=closed]:fade-out-0 sm:data-[state=closed]:zoom-out-100 sm:data-[state=closed]:slide-out-to-left",
          className
        )}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

interface SideDialogHeaderProps {
  children: React.ReactNode;
  className?: string;
  onBack?: () => void;
  onClose?: () => void;
  showBack?: boolean;
  showClose?: boolean;
}

function SideDialogHeader({
  children,
  className,
  onBack,
  onClose,
  showBack = true,
  showClose = false,
}: SideDialogHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-3 px-5 pt-8 pb-3 sm:gap-4 sm:px-8 sm:pt-14 sm:pb-4 dark:border-dark-500", className)}>
      <div className="flex items-center justify-between">
        {showBack && (
          <DialogPrimitive.Close asChild>
            <button
              onClick={onBack}
              className="rounded-full p-1.5 text-meristem-grey-600 transition-colors bg-meristem-grey-75 dark:text-dark-100 dark:hover:bg-dark-500"
            >
              <ArrowLeft  strokeWidth={1.5} className="h-5 w-5" />
            </button>
          </DialogPrimitive.Close>
        )}
        {showClose && (
          <DialogPrimitive.Close asChild>
            <button
              onClick={onClose}
              className="ml-auto rounded-full p-1 text-meristem-grey-400 transition-colors bg-meristem-grey-75 hover:bg-meristem-grey-75 dark:text-dark-200 dark:hover:bg-dark-500"
            >
              <X className="h-5 w-5" />
            </button>
          </DialogPrimitive.Close>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}

function SideDialogTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <DialogPrimitive.Title
      className={cn(
        "text-base font-medium text-meristem-grey-650 sm:text-lg dark:text-white",
        className
      )}
    >
      {children}
    </DialogPrimitive.Title>
  );
}

function SideDialogDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <DialogPrimitive.Description
      className={cn("text-sm text-meristem-grey-400 dark:text-dark-200", className)}
    >
      {children}
    </DialogPrimitive.Description>
  );
}

function SideDialogBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex-1 overflow-y-auto px-5 py-3 sm:px-8 sm:py-4", className)}>
      {children}
    </div>
  );
}

function SideDialogFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "px-5 py-3 pb-6 sm:px-8 sm:py-4 sm:pb-10 dark:border-dark-500",
        className
      )}
    >
      {children}
    </div>
  );
}

export {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogDescription,
  SideDialogBody,
  SideDialogFooter,
};
