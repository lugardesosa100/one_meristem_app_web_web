"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Landmark, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormTabs } from "@/components/ui/form-tabs";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Spinner } from "@/components/ui/spinner";
import { AddNewCardDialog } from "@/components/dashboard/add-new-card-dialog";
import { useAddBankAccount, useBanks, useResolveAccount, useWithdrawalAccounts } from "@/hooks/use-wallet";
import { resolveAccountDisplayName } from "@/lib/types/wallet";

const TABS = ["Withdrawal Bank", "Linked Cards"] as const;

export interface LinkedCard {
  last4: string;
  first4: string;
  holderName: string;
}

interface LinkedBankAccount {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  isDefault: boolean;
}

interface BankAccountRowProps {
  bankName: string;
  accountNumber: string;
  onEdit: () => void;
}

function BankAccountRow({ bankName, accountNumber, onEdit }: BankAccountRowProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-300">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-msbl-green-25 dark:bg-msbl-green/20">
          <Landmark className="size-5 text-msbl-green-750 dark:text-msbl-green" />
        </div>
        <div>
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
            {bankName}
          </p>
          <p className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
            {accountNumber}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="flex items-center gap-1 text-sm font-medium text-mtl-blue hover:underline"
      >
        <Pencil className="size-3.5" />
        Edit
      </button>
    </div>
  );
}

interface BankAccountFormProps {
  initialBankCode?: string;
  initialAccountNumber?: string;
  isDefault: boolean;
  submitLabel: string;
  submittingLabel: string;
  onSuccess: () => void;
}

function BankAccountForm({
  initialBankCode = "",
  initialAccountNumber = "",
  isDefault,
  submitLabel,
  submittingLabel,
  onSuccess,
}: BankAccountFormProps) {
  const { data: banksResponse, isLoading: isLoadingBanks } = useBanks();
  const { mutate: resolveAccount, isPending: isResolving, data: resolvedData, reset: resetResolve } =
    useResolveAccount();
  const { mutate: addBankAccount, isPending: isAdding } = useAddBankAccount();

  const [bankCode, setBankCode] = useState(initialBankCode);
  const [accountNumber, setAccountNumber] = useState(initialAccountNumber);

  const banks = useMemo(() => banksResponse?.data ?? [], [banksResponse]);
  const bankOptions = useMemo(
    () => banks.map((bank) => ({ id: bank.bankCode, name: bank.bankName })),
    [banks]
  );
  const selectedBank = banks.find((b) => b.bankCode === bankCode);

  const resolvedName = resolvedData?.data ? resolveAccountDisplayName(resolvedData.data) : null;

  useEffect(() => {
    resetResolve();
    if (bankCode && accountNumber.length === 10) {
      resolveAccount({ accountNumber, bankCode });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankCode, accountNumber]);

  const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setAccountNumber(value);
  };

  const handleSubmit = () => {
    if (!bankCode || accountNumber.length !== 10 || !resolvedName || !selectedBank) return;

    addBankAccount(
      { bankCode, accountNumber, isDefault, coreBankCode: selectedBank.coreBankCode },
      {
        onSuccess: () => {
          setBankCode("");
          setAccountNumber("");
          onSuccess();
        },
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <SearchableSelect
          value={selectedBank?.bankName ?? ""}
          onValueChange={(name) => {
            const bank = banks.find((b) => b.bankName === name);
            setBankCode(bank?.bankCode ?? "");
          }}
          options={bankOptions}
          placeholder="Select Bank"
          searchPlaceholder="Search banks..."
          isLoading={isLoadingBanks}
        />
      </div>

      {bankCode && (
        <div className="space-y-1.5">
          <Input
            type="text"
            inputMode="numeric"
            placeholder="Enter 10-digit account number"
            value={accountNumber}
            onChange={handleAccountNumberChange}
            maxLength={10}
          />
          {isResolving && (
            <p className="flex items-center gap-2 text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
              <Spinner className="size-3" />
              Resolving account name...
            </p>
          )}
          {!isResolving && resolvedName && (
            <p className="text-xs font-medium text-msbl-green-750 dark:text-msbl-green">
              {resolvedName}
            </p>
          )}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg bg-msbl-green-25 p-3 dark:bg-msbl-green/10">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-msbl-green-750 dark:text-msbl-green" />
        <p className="text-xs text-meristem-grey-500 dark:text-meristem-grey-300">
          You can only use an account number from a major bank linked to your BVN and registered in your name.
        </p>
      </div>

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!resolvedName || isAdding}
        className="w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700"
      >
        {isAdding ? (
          <>
            <Spinner className="size-4" />
            {submittingLabel}
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </div>
  );
}

function AddBankAccountForm({ hasExistingAccount }: { hasExistingAccount: boolean }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-300">
        Add Another Bank
      </p>
      <BankAccountForm
        isDefault={!hasExistingAccount}
        submitLabel="Add Bank"
        submittingLabel="Adding..."
        onSuccess={() => {}}
      />
    </div>
  );
}

interface EditBankAccountDialogProps {
  account: LinkedBankAccount | null;
  onOpenChange: (open: boolean) => void;
}

function EditBankAccountDialog({ account, onOpenChange }: EditBankAccountDialogProps) {
  return (
    <Dialog open={!!account} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 rounded-2xl border-none p-6 shadow-xl sm:max-w-[460px]">
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-medium text-meristem-grey-650 dark:text-white">
            Edit Withdrawal Bank
          </DialogTitle>
          <DialogDescription className="sr-only">
            Update the bank and account number for this withdrawal destination
          </DialogDescription>
        </DialogHeader>

        {account && (
          <BankAccountForm
            key={`${account.bankCode}-${account.accountNumber}`}
            initialBankCode={account.bankCode}
            initialAccountNumber={account.accountNumber}
            isDefault={account.isDefault}
            submitLabel="Save Changes"
            submittingLabel="Saving..."
            onSuccess={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export function WithdrawalBankTab() {
  const { data: accountsResponse, isLoading } = useWithdrawalAccounts();
  const [editingAccount, setEditingAccount] = useState<LinkedBankAccount | null>(null);

  const accounts = accountsResponse?.data;
  const linkedAccounts = useMemo<LinkedBankAccount[]>(() => {
    if (!accounts) return [];
    const list: LinkedBankAccount[] = [];
    if (accounts.bankAccountNo) {
      list.push({
        bankName: accounts.bankName ?? "Bank",
        bankCode: accounts.bankCode ?? "",
        accountNumber: accounts.bankAccountNo,
        isDefault: true,
      });
    }
    if (accounts.altBankAccountNo) {
      list.push({
        bankName: accounts.altBankName ?? "Bank",
        bankCode: accounts.altBankCode ?? "",
        accountNumber: accounts.altBankAccountNo,
        isDefault: false,
      });
    }
    return list;
  }, [accounts]);

  const hasReachedLimit = linkedAccounts.length >= 2;

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner className="size-6" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {linkedAccounts.map((account) => (
        <BankAccountRow
          key={account.accountNumber}
          bankName={account.bankName}
          accountNumber={account.accountNumber}
          onEdit={() => setEditingAccount(account)}
        />
      ))}

      {!hasReachedLimit && <AddBankAccountForm hasExistingAccount={linkedAccounts.length > 0} />}

      <EditBankAccountDialog
        account={editingAccount}
        onOpenChange={(open) => !open && setEditingAccount(null)}
      />
    </div>
  );
}

interface LinkedCardsTabProps {
  linkedCards: LinkedCard[];
  onRemoveCard: (card: LinkedCard) => void;
  onAddCard: () => void;
}

export function LinkedCardsTab({ linkedCards, onRemoveCard, onAddCard }: LinkedCardsTabProps) {
  return (
    <div className="space-y-4">
      {linkedCards.map((card) => (
        <div
          key={`${card.first4}-${card.last4}`}
          className="relative overflow-hidden rounded-2xl p-5 text-white"
          style={{
            backgroundImage: "url('/images/card-purple-bg.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="h-6 w-8 rounded bg-white/30" />
            <svg viewBox="0 0 24 24" className="size-6 rotate-90 opacity-80" fill="currentColor">
              <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 2a8 8 0 110 16 8 8 0 010-16zm-1 4v6l5-3-5-3z" />
            </svg>
          </div>
          <p className="mt-8 text-lg font-medium tracking-widest">
            {card.first4} **** **** {card.last4}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-white/80">{card.holderName}</p>
            <div className="flex -space-x-2">
              <span className="size-6 rounded-full bg-error" />
              <span className="size-6 rounded-full bg-warning/80" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRemoveCard(card)}
            className="absolute right-4 top-4 text-xs font-medium text-error"
          >
            Delete Card
          </button>
        </div>
      ))}

      <div className="flex items-start gap-2 rounded-lg bg-msbl-green-25 p-3 dark:bg-msbl-green/10">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-msbl-green-750 dark:text-msbl-green" />
        <p className="text-xs text-meristem-grey-500 dark:text-meristem-grey-300">
          Only active cards that are registered in your name can be added.
        </p>
      </div>

      <Button
        type="button"
        onClick={onAddCard}
        className="w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900 dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700"
      >
        <Plus className="size-4" />
        Add New Card
      </Button>
    </div>
  );
}

interface BanksAndCardsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BanksAndCardsDialog({ open, onOpenChange }: BanksAndCardsDialogProps) {
  const [activeTab, setActiveTab] = useState<string>(TABS[0]);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [linkedCards, setLinkedCards] = useState<LinkedCard[]>([]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="gap-5 rounded-2xl border-none p-6 shadow-xl sm:max-w-[460px]">
          <DialogHeader className="text-left">
            <DialogTitle className="text-lg font-medium text-meristem-grey-650 dark:text-white">
              Banks &amp; Cards
            </DialogTitle>
            <DialogDescription className="sr-only">
              Manage your withdrawal bank accounts and linked cards
            </DialogDescription>
          </DialogHeader>

          <FormTabs tabs={[...TABS]} activeTab={activeTab} onTabChange={setActiveTab} />

          <div className="max-h-[60vh] overflow-y-auto">
            {activeTab === TABS[0] ? (
              <WithdrawalBankTab />
            ) : (
              <LinkedCardsTab
                linkedCards={linkedCards}
                onRemoveCard={(card) =>
                  setLinkedCards((prev) =>
                    prev.filter((c) => c.last4 !== card.last4 || c.first4 !== card.first4)
                  )
                }
                onAddCard={() => setAddCardOpen(true)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AddNewCardDialog
        open={addCardOpen}
        onOpenChange={setAddCardOpen}
        onCardAdded={(card) => {
          setLinkedCards((prev) => [...prev, card]);
          setAddCardOpen(false);
        }}
      />
    </>
  );
}
