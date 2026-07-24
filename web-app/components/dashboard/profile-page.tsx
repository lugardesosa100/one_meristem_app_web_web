"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { Field, FieldContent, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AvatarSelectionModal } from "@/components/dashboard/avatar-selection-modal";

function getNextOfKinPath(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl/profile/next-of-kin";
  if (pathname?.startsWith("/trustees")) return "/trustees/profile/next-of-kin";
  return "/mwml/profile/next-of-kin";
}

function getChangePasswordPath(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl/profile/change-password";
  if (pathname?.startsWith("/trustees")) return "/trustees/profile/change-password";
  return "/mwml/profile/change-password";
}

function getMaritalStatusPath(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl/profile/marital-status";
  if (pathname?.startsWith("/trustees")) return "/trustees/profile/marital-status";
  return "/mwml/profile/marital-status";
}

function getChangePinPath(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl/profile/change-pin";
  if (pathname?.startsWith("/trustees")) return "/trustees/profile/change-pin";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl/profile/change-pin";
  return "/mwml/profile/change-pin";
}

// Only available under mwml for now — the proof-of-address sub-flow this checklist
// links to is likewise mwml-only.
function getVerificationStatusPath(): string {
  return "/mwml/profile/verification-status";
}

export function ProfilePageContent() {
  const { user, isLoading } = useUser();
  const pathname = usePathname();
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 text-center text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
        Loading profile...
      </div>
    );
  }

  const firstName = user?.firstName ?? "";
  const lastName = user?.lastName ?? "";
  const email = user?.email ?? "";
  const phoneNumber = user?.phoneNumber ?? "";
  const nextOfKinPath = getNextOfKinPath(pathname);
  const changePasswordPath = getChangePasswordPath(pathname);
  const maritalStatusPath = getMaritalStatusPath(pathname);
  const changePinPath = getChangePinPath(pathname);
  const verificationStatusPath = getVerificationStatusPath();

  return (
    <div className="mx-0 max-w-6xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-normal text-meristem-grey-650 dark:text-dark-50">
          Profile
        </h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="rounded-2xl bg-neutral-250 p-6 shadow-sm shadow-meristem-grey-100/50 dark:border-dark-500 dark:bg-dark-700 dark:shadow-none">
          <div className="flex flex-col items-center gap-4 rounded-3xl p-4 text-center">
            <div className="relative h-24 w-24 overflow-hidden rounded-full bg-meristem-grey-100 shadow-sm dark:border-dark-500 dark:bg-dark-500">
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt="User avatar"
                  className="size-full object-cover"
                />
              ) : (
                <Image
                  src="/images/default-avatar.png"
                  alt="User avatar"
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(true)}
                className="inline-block underline text-sm font-normal text-mwml-purple hover:text-mwml-purple-800"
              >
                Change Avatar
              </button>
            </div>
          </div>

          <AvatarSelectionModal open={avatarModalOpen} onOpenChange={setAvatarModalOpen} />

          <div className="rounded-3xl p-4 text-sm text-meristem-grey-600 dark:border-dark-500 dark:bg-dark-600 dark:text-meristem-grey-300">
            <div className="space-y-1">
              <div className="px-4 py-3 text-center hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700">
                State of Origin
              </div>
              <Link
                href={maritalStatusPath}
                className="block w-full px-4 py-3 text-center transition hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700 dark:hover:bg-dark-500"
              >
                Marital Status
              </Link>
              <Link
                href={changePasswordPath}
                className="block w-full px-4 py-3 text-center transition hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700 dark:hover:bg-dark-500"
              >
                Change Password
              </Link>
              <Link
                href={nextOfKinPath}
                className="block w-full px-4 py-3 text-center transition hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700 dark:hover:bg-dark-500"
              >
                Next of Kin
              </Link>
              <Link
                href={changePinPath}
                className="block w-full px-4 py-3 text-center transition hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700 dark:hover:bg-dark-500"
              >
                Change PIN
              </Link>
              <Link
                href={verificationStatusPath}
                className="block w-full px-4 py-3 text-center transition hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700 dark:hover:bg-dark-500"
              >
                Verification Status
              </Link>
            </div>
          </div>
        </div>

        <div className="p-6 dark:border-dark-500 dark:bg-dark-800 dark:shadow-none">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="">
              <p className="text-lg font-normal text-meristem-grey-650 dark:text-meristem-grey-350">
                Personal Information
              </p>

            </div>
         
          </div>

          <FieldGroup className="gap-6 border-t border-neutral-350 pt-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="firstName">First Name</FieldLabel>
                <FieldContent>
                  <Input
                    id="firstName"
                    defaultValue={firstName}
                    placeholder="First Name"
                    aria-label="First Name"
                    disabled
                  />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="lastName">Last Name</FieldLabel>
                <FieldContent>
                  <Input
                    id="lastName"
                    defaultValue={lastName}
                    placeholder="Last Name"
                    aria-label="Last Name"
                    disabled
                  />
                </FieldContent>
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="email">Email Address</FieldLabel>
                <FieldContent>
                  <Input
                    id="email"
                    type="email"
                    defaultValue={email}
                    placeholder="Email Address"
                    aria-label="Email Address"
                    disabled
                  />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="font-light text-meristem-grey-425" htmlFor="phone">Phone Number</FieldLabel>
                <FieldContent>
                  <Input
                    id="phone"
                    defaultValue={phoneNumber}
                    placeholder="Phone Number"
                    aria-label="Phone Number"
                    disabled
                  />
                </FieldContent>
              </Field>
            </div>
          </FieldGroup>
        </div>
      </div>
    </div>
  );
}
