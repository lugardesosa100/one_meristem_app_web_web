"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import { FormSelect, type FormSelectOption } from "@/components/ui/form-select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNextOfKin, useCreateNextOfKin, useUser } from "@/hooks/use-user";
import { AvatarSelectionModal } from "@/components/dashboard/avatar-selection-modal";
import { handleApiError } from "@/lib/axios";

const RELATIONSHIP_OPTIONS: FormSelectOption[] = [
  { id: "WIFE", name: "Wife" },
  { id: "HUSBAND", name: "Husband" },
  { id: "PARTNER", name: "Partner" },
  { id: "MOTHER", name: "Mother" },
  { id: "FATHER", name: "Father" },
  { id: "BROTHER", name: "Brother" },
  { id: "SISTER", name: "Sister" },
  { id: "COUSIN", name: "Cousin" },
  { id: "SON", name: "Son" },
  { id: "DAUGHTER", name: "Daughter" },
  { id: "UNCLE", name: "Uncle" },
  { id: "AUNTY", name: "Aunty" },
  { id: "NEPHEW", name: "Nephew" },
  { id: "NIECE", name: "Niece" },
  { id: "LEGAL_GUARDIAN", name: "Legal Guardian" },
  { id: "OTHERS", name: "Others" },
];

interface NextOfKinForm {
  fullName: string;
  email: string;
  phoneNumber: string;
  nextOfKins: string;
  relationship: string;
}

export function NextOfKinPageContent() {
  const pathname = usePathname();
  const { user } = useUser();
  const { data, isLoading } = useNextOfKin();
  const { mutateAsync: createNextOfKin, isPending } = useCreateNextOfKin();
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const changePasswordPath = pathname?.replace(/\/next-of-kin$/, "/change-password") ?? "#";
  const maritalStatusPath = pathname?.replace(/\/next-of-kin$/, "/marital-status") ?? "#";

  const nextOfKin = data?.data ?? null;
  const hasDetails = !isLoading && Boolean(nextOfKin?.fullName);

  // When there are no details, the dialog is open by default.
  // userDismissed tracks when the user explicitly closes without saving.
  const [userDismissed, setUserDismissed] = useState(false);
  const isDialogOpen = !isLoading && !hasDetails && !userDismissed;

  const handleOpenDialog = () => setUserDismissed(false);
  const handleDialogChange = (open: boolean) => {
    if (!open) setUserDismissed(true);
  };

  const [form, setForm] = useState<NextOfKinForm>({
    fullName: "",
    email: "",
    phoneNumber: "",
    nextOfKins: "",
    relationship: "",
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // FormSelect stores option.name as value; resolve back to the enum id for the API
  const selectedOption = RELATIONSHIP_OPTIONS.find((opt) => opt.name === form.nextOfKins);
  const isOthers = selectedOption?.id === "OTHERS";

  const canSubmit =
    form.fullName.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.phoneNumber.trim().length > 0 &&
    form.nextOfKins.trim().length > 0 &&
    (!isOthers || form.relationship.trim().length > 0) &&
    agreedToTerms;

  const handleInputChange = (field: keyof NextOfKinForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    try {
      await createNextOfKin({
        fullName: form.fullName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        nextOfKins: String(selectedOption?.id ?? form.nextOfKins),
        ...(isOthers ? { relationship: form.relationship } : {}),
      });
      toast.success("Next of kin saved successfully.");
      // dialog closes automatically once hasDetails becomes true after query re-fetch
    } catch (error) {
      const apiError = handleApiError(error);
      toast.error(apiError.message);
    }
  };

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

            <AvatarSelectionModal open={avatarModalOpen} onOpenChange={setAvatarModalOpen} />
          </div>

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
              <div className="rounded-xl bg-meristem-green/10 px-4 py-3 text-center font-medium text-meristem-green dark:bg-meristem-green/20">
                Next of Kin
              </div>
              <div className="px-4 py-3 text-center hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700">
                Change PIN
              </div>
              <div className="px-4 py-3 text-center hover:border-meristem-green hover:bg-meristem-green/5 dark:border-dark-600 dark:bg-dark-700">
                Verification Status
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 dark:border-dark-500 dark:bg-dark-800 dark:shadow-none">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-lg font-normal text-meristem-grey-650 dark:text-meristem-grey-350">
              Next of Kin
            </p>
            {/* {!hasDetails && (
              <Button variant="outline" onClick={handleOpenDialog}>
                Add Next of Kin
              </Button>
            )} */}
          </div>

          <FieldGroup className="gap-6 border-t border-neutral-350 pt-4">
            {isLoading ? (
              <div className="text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
                Loading...
              </div>
            ) : hasDetails ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field>
                    <FieldLabel className="font-light text-meristem-grey-425" htmlFor="nextOfKinFullName">
                      Full Name
                    </FieldLabel>
                    <FieldContent>
                      <Input id="nextOfKinFullName" value={nextOfKin?.fullName ?? ""} disabled />
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel className="font-light text-meristem-grey-425" htmlFor="nextOfKinEmail">
                      Email Address
                    </FieldLabel>
                    <FieldContent>
                      <Input id="nextOfKinEmail" value={nextOfKin?.email ?? ""} disabled />
                    </FieldContent>
                  </Field>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field>
                    <FieldLabel className="font-light text-meristem-grey-425" htmlFor="nextOfKinPhone">
                      Phone Number
                    </FieldLabel>
                    <FieldContent>
                      <Input id="nextOfKinPhone" value={nextOfKin?.phoneNumber ?? ""} disabled />
                    </FieldContent>
                  </Field>
                  <Field>
                    <FieldLabel className="font-light text-meristem-grey-425" htmlFor="nextOfKinRelationship">
                      Relationship
                    </FieldLabel>
                    <FieldContent>
                      <Input id="nextOfKinRelationship" value={nextOfKin?.relationship ?? ""} disabled />
                    </FieldContent>
                  </Field>
                </div>

                <div className="rounded-2xl bg-meristem-grey-50 p-4 text-sm text-meristem-grey-600 dark:bg-dark-700 dark:text-meristem-grey-300">
                  Next of kin details are view-only and cannot be updated from this tab.
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-meristem-grey-200 bg-meristem-grey-50 p-8 text-center text-sm text-meristem-grey-600 dark:border-dark-500 dark:bg-dark-700 dark:text-meristem-grey-300">
                <p className="mb-3 font-medium text-meristem-grey-800 dark:text-dark-50">
                  No next of kin details found.
                </p>
                <p className="mb-6">
                  Add the details now using the popup. Once saved, these fields will be read-only.
                </p>
                <Button variant="default" onClick={handleOpenDialog}>
                  Add Next of Kin Details
                </Button>
              </div>
            )}
          </FieldGroup>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent
          className="max-h-[90dvh] overflow-y-auto p-4 sm:p-6 sm:max-w-lg"
          closeButtonClassName="absolute right-auto bg-neutral top-6 left-4 p-2 rounded-full"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="mt-10 sm:mt-12 font-normal text-base sm:text-lg">Next of Kin</DialogTitle>
          </DialogHeader>

          <form className="mt-2 space-y-3 sm:space-y-4" onSubmit={handleSubmit}>
            <FieldGroup className="gap-3 sm:gap-4">
              <Field>
                <FieldLabel className="text-xs sm:text-sm font-light text-meristem-grey-425" htmlFor="fullName">
                  Full Name
                </FieldLabel>
                <FieldContent>
                  <Input
                    id="fullName"
                    className="h-8 sm:h-10 text-xs sm:text-sm text-meristem-grey-425"
                    value={form.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    placeholder="Enter next of kin full name"
                  />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="text-xs sm:text-sm font-light text-meristem-grey-425" htmlFor="email">
                  Email Address
                </FieldLabel>
                <FieldContent>
                  <Input
                    id="email"
                    type="email"
                    className="h-8 sm:h-10 text-xs sm:text-sm text-meristem-grey-425"
                    value={form.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Enter next of kin email"
                  />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="text-xs sm:text-sm font-light text-meristem-grey-425" htmlFor="phoneNumber">
                  Phone Number
                </FieldLabel>
                <FieldContent>
                  <PhoneNumberInput
                    id="phoneNumber"
                    value={form.phoneNumber}
                    onChange={(value) => handleInputChange("phoneNumber", value)}
                    placeholder="812 3792 873"
                    valueClassName="text-meristem-grey-425"
                    inputSize="sm"
                  />
                </FieldContent>
              </Field>
              <Field>
                <FieldLabel className="text-xs sm:text-sm font-light text-meristem-grey-425" htmlFor="nextOfKins">
                  Relationship
                </FieldLabel>
                <FieldContent>
                  <FormSelect
                    className="h-8 sm:h-9 text-xs sm:text-sm text-meristem-grey-425 w-full"
                    value={form.nextOfKins}
                    onValueChange={(value) => handleInputChange("nextOfKins", value)}
                    options={RELATIONSHIP_OPTIONS}
                    placeholder="This person is my..."
                  />
                </FieldContent>
              </Field>
              {isOthers && (
                <Field>
                  <FieldLabel className="text-xs sm:text-sm font-light text-meristem-grey-425" htmlFor="relationship">
                    Specify Relationship
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="relationship"
                      className="h-8 sm:h-10 text-xs sm:text-sm text-meristem-grey-425"
                      value={form.relationship}
                      onChange={(e) => handleInputChange("relationship", e.target.value)}
                      placeholder="e.g. Grand Father"
                    />
                  </FieldContent>
                </Field>
              )}
            </FieldGroup>

            <div className="flex items-start gap-3 rounded-2xl text-sm text-meristem-grey-275 dark:border-dark-500 dark:bg-dark-700 dark:text-meristem-grey-300">
              <Switch
                checked={agreedToTerms}
                onCheckedChange={setAgreedToTerms}
                className="mt-1"
              />
              <div className="min-w-0 text-sm leading-4">
                <span className="font-normal text-xs text-meristem-grey-275 dark:text-dark-100">
                  I understand that once I assign a Next of Kin, changes can only be made through customer support.
                </span>
              </div>
            </div>

            <DialogFooter>
              <Button className="w-full h-9 sm:h-12 text-sm sm:text-base" type="submit" variant="default" disabled={!canSubmit || isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
