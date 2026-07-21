"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User as UserIcon,
  ShieldCheck,
  CreditCard,
  TrendingUp,
  KeyRound,
  Fingerprint,
  Lock,
  UserPlus,
  Users,
  HelpCircle,
  MessageCircle,
  Sparkles,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@/hooks/use-user";
import { useLogout } from "@/hooks/use-auth";
import { Field, FieldContent, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AvatarSelectionModal } from "@/components/dashboard/avatar-selection-modal";
import { InvestmentProfileDialog } from "@/components/dashboard/investment-profile-dialog";
import { RiskAssessmentDialog } from "@/components/dashboard/risk-assessment-dialog";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full transition-colors",
        checked ? "bg-[var(--subsidiary-primary)]" : "bg-meristem-grey-200 dark:bg-dark-500"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-4 rounded-full bg-white transition-transform",
          checked ? "translate-x-4" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

function NavRow({
  icon: Icon,
  label,
  href,
  active,
  danger,
  onClick,
  trailing,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href?: string;
  active?: boolean;
  danger?: boolean;
  onClick?: () => void;
  trailing?: React.ReactNode;
}) {
  const content = (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
        active
          ? "bg-meristem-grey-75 font-medium text-meristem-grey-700 dark:bg-dark-600 dark:text-white"
          : danger
          ? "text-error hover:bg-error-50 dark:hover:bg-error/10"
          : "text-meristem-grey-600 hover:bg-meristem-grey-75 dark:text-dark-100 dark:hover:bg-dark-600"
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="flex-1 truncate text-left">{label}</span>
      {trailing}
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full">
        {content}
      </button>
    );
  }

  return (
    <Link href={href ?? "#"} className="block">
      {content}
    </Link>
  );
}

export function SettingsPageContent() {
  const { user, isLoading } = useUser();
  const pathname = usePathname();
  const logout = useLogout();
  const prefix = getSubsidiaryPrefix(pathname);

  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [investmentProfileOpen, setInvestmentProfileOpen] = useState(false);
  const [riskAssessmentOpen, setRiskAssessmentOpen] = useState(false);
  const [biometricLogin, setBiometricLogin] = useState(false);
  const [interestFreeInvestment, setInterestFreeInvestment] = useState(!!user?.interestFreeInvestmentSet);

  const handleTakeAssessment = () => {
    setInvestmentProfileOpen(false);
    // Small delay to let the profile dialog close before opening the assessment
    setTimeout(() => setRiskAssessmentOpen(true), 200);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 text-center text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
        Loading settings...
      </div>
    );
  }

  const firstName = user?.firstName ?? "";
  const lastName = user?.lastName ?? "";
  const email = user?.email ?? "";
  const phoneNumber = user?.phoneNumber ?? "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "—";
  const verificationStatusPath = "/mwml/profile/verification-status";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-normal text-meristem-grey-650 dark:text-dark-50">Settings</h1>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-5 rounded-2xl border border-meristem-grey-150 bg-white p-5 dark:border-dark-500 dark:bg-dark-700">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="relative size-20 overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-500">
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt="User avatar" className="size-full object-cover" />
              ) : (
                <Image src="/images/default-avatar.png" alt="User avatar" fill className="object-cover" />
              )}
            </div>
            <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{fullName}</p>
            <button
              type="button"
              onClick={() => setAvatarModalOpen(true)}
              className="text-xs font-medium text-[var(--subsidiary-primary)] underline"
            >
              Edit Avatar
            </button>
          </div>

          <AvatarSelectionModal open={avatarModalOpen} onOpenChange={setAvatarModalOpen} />
          <InvestmentProfileDialog
            open={investmentProfileOpen}
            onOpenChange={setInvestmentProfileOpen}
            onTakeAssessment={handleTakeAssessment}
          />
          <RiskAssessmentDialog open={riskAssessmentOpen} onOpenChange={setRiskAssessmentOpen} />

          <div className="space-y-1">
            <NavRow icon={UserIcon} label="Profile" href={`${prefix}/settings`} active />
            <NavRow icon={ShieldCheck} label="Verification Status" href={verificationStatusPath} />
            <NavRow icon={CreditCard} label="Banks and Cards" href={`${prefix}/profile/banks-and-cards`} />
            <NavRow icon={TrendingUp} label="Investment Profile" onClick={() => setInvestmentProfileOpen(true)} />
          </div>

          <div>
            <p className="mb-1.5 px-3 text-xs font-medium uppercase tracking-wide text-meristem-grey-400 dark:text-dark-200">
              Security
            </p>
            <div className="space-y-1">
              <NavRow icon={KeyRound} label="Change Password" href={`${prefix}/profile/change-password`} />
              <NavRow
                icon={Fingerprint}
                label="Biometric Login"
                trailing={<ToggleSwitch checked={biometricLogin} onChange={setBiometricLogin} />}
              />
              <NavRow icon={Lock} label="Change PIN" href={`${prefix}/profile/change-pin`} />
              <NavRow icon={UserPlus} label="Create Dependent Account" href={`${prefix}/profile/create-dependent`} />
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-3 text-xs font-medium uppercase tracking-wide text-meristem-grey-400 dark:text-dark-200">
              Others
            </p>
            <div className="space-y-1">
              <NavRow icon={Users} label="Refer a friend" href={`${prefix}/refer`} />
              <NavRow icon={HelpCircle} label="FAQs" href={`${prefix}/faqs`} />
              <NavRow icon={MessageCircle} label="Talk to support" href={`${prefix}/contact`} />
              <NavRow
                icon={Sparkles}
                label="Interest-Free Investment"
                trailing={<ToggleSwitch checked={interestFreeInvestment} onChange={setInterestFreeInvestment} />}
              />
              <NavRow icon={LogOut} label="Sign Out" danger onClick={logout} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-meristem-grey-150 bg-white p-6 dark:border-dark-500 dark:bg-dark-700">
          <p className="mb-4 text-lg font-normal text-meristem-grey-650 dark:text-meristem-grey-350">
            Basic Information
          </p>

          <FieldGroup className="gap-6 border-t border-meristem-grey-150 pt-4 dark:border-dark-500">
            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="firstName">First Name</FieldLabel>
                <FieldContent>
                  <Input id="firstName" defaultValue={firstName} placeholder="First Name" disabled />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="lastName">Last Name</FieldLabel>
                <FieldContent>
                  <Input id="lastName" defaultValue={lastName} placeholder="Last Name" disabled />
                </FieldContent>
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="email">Email Address</FieldLabel>
                <FieldContent>
                  <Input id="email" type="email" defaultValue={email} placeholder="Email Address" disabled />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="phone">Phone Number</FieldLabel>
                <FieldContent>
                  <Input id="phone" defaultValue={phoneNumber} placeholder="Phone Number" disabled />
                </FieldContent>
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="occupation">Occupation</FieldLabel>
                <FieldContent>
                  <Input id="occupation" placeholder="Not provided" disabled />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="address">Address</FieldLabel>
                <FieldContent>
                  <Input id="address" placeholder="Not provided" disabled />
                </FieldContent>
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="stateOfOrigin">State of Origin</FieldLabel>
                <FieldContent>
                  <Input id="stateOfOrigin" placeholder="Not provided" disabled />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="maritalStatus">Marital Status</FieldLabel>
                <FieldContent>
                  <Input id="maritalStatus" placeholder="Not provided" disabled />
                </FieldContent>
              </Field>
            </div>
          </FieldGroup>

          <div className="mt-6 border-t border-meristem-grey-150 pt-4 dark:border-dark-500">
            <Link
              href={`${prefix}/profile/next-of-kin`}
              className="text-sm font-medium text-[var(--subsidiary-primary)] underline"
            >
              Next of Kin
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
