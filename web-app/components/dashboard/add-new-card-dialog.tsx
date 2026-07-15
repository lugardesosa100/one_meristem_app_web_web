"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { LinkedCard } from "@/components/dashboard/banks-and-cards-dialog";

type CardBrand = "visa" | "mastercard" | null;

function detectCardBrand(digits: string): CardBrand {
  if (digits.startsWith("4")) return "visa";
  const prefix = parseInt(digits.slice(0, 2), 10);
  if (prefix >= 51 && prefix <= 55) return "mastercard";
  return null;
}

function formatCardNumber(digits: string): string {
  return digits.match(/.{1,4}/g)?.join(" ") ?? digits;
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidExpiry(expiry: string): boolean {
  const match = expiry.match(/^(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year = parseInt(match[2], 10);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

interface AddNewCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCardAdded: (card: LinkedCard) => void;
}

export function AddNewCardDialog({ open, onOpenChange, onCardAdded }: AddNewCardDialogProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [touched, setTouched] = useState(false);

  const digits = cardNumber.replace(/\D/g, "");
  const brand = detectCardBrand(digits);

  const isCardNumberValid = /^\d{4} \d{4} \d{4} \d{4}$/.test(cardNumber);
  const isExpiryValid = isValidExpiry(expiry);
  const isCvvValid = /^\d{3}$/.test(cvv);
  const isFormValid = isCardNumberValid && isExpiryValid && isCvvValid;

  const reset = () => {
    setCardNumber("");
    setExpiry("");
    setCvv("");
    setTouched(false);
  };

  const handleSubmit = () => {
    setTouched(true);
    if (!isFormValid) return;

    onCardAdded({
      first4: digits.slice(0, 4),
      last4: digits.slice(-4),
      holderName: "",
    });
    reset();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="gap-5 rounded-2xl border-none p-6 shadow-xl sm:max-w-[400px]">
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-medium text-meristem-grey-650 dark:text-white">
            Add New Card
          </DialogTitle>
          <DialogDescription className="sr-only">
            Enter your card details to link a new card
          </DialogDescription>
        </DialogHeader>

        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="cardNumber" className="text-meristem-grey-400 dark:text-dark-200 font-light">
              Card Number
            </FieldLabel>
            <FieldContent>
              <div className="relative">
                {brand && (
                  <span
                    className={`absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase ${
                      brand === "visa" ? "text-blue-700" : "text-orange-600"
                    }`}
                  >
                    {brand === "visa" ? "VISA" : "MC"}
                  </span>
                )}
                <Input
                  id="cardNumber"
                  inputMode="numeric"
                  placeholder="0000 0000 0000 000"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16)))}
                  maxLength={19}
                  className={brand ? "pl-14" : undefined}
                  aria-invalid={touched && !isCardNumberValid}
                />
              </div>
              {touched && !isCardNumberValid && (
                <FieldError errors={[{ message: "Enter a valid 16-digit card number" }]} />
              )}
            </FieldContent>
          </Field>

          <div className="flex gap-4">
            <Field className="flex-1">
              <FieldLabel htmlFor="expiry" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                Expiry Date
              </FieldLabel>
              <FieldContent>
                <Input
                  id="expiry"
                  inputMode="numeric"
                  placeholder="MM/YYYY"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  maxLength={7}
                  aria-invalid={touched && !isExpiryValid}
                />
                {touched && !isExpiryValid && <FieldError errors={[{ message: "Invalid expiry" }]} />}
              </FieldContent>
            </Field>

            <Field className="flex-1">
              <FieldLabel htmlFor="cvv" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                CVV
              </FieldLabel>
              <FieldContent>
                <Input
                  id="cvv"
                  type="password"
                  inputMode="numeric"
                  placeholder="000"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                  maxLength={3}
                  aria-invalid={touched && !isCvvValid}
                />
                {touched && !isCvvValid && <FieldError errors={[{ message: "Invalid CVV" }]} />}
              </FieldContent>
            </Field>
          </div>

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={touched && !isFormValid}
            className="w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700"
          >
            Add Card
          </Button>
        </FieldGroup>
      </DialogContent>
    </Dialog>
  );
}
