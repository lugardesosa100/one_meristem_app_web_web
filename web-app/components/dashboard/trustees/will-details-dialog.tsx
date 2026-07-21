"use client";

import { SideDialog, SideDialogContent, SideDialogHeader, SideDialogBody } from "@/components/ui/side-dialog";
import { Spinner } from "@/components/ui/spinner";
import { useWillApplication } from "@/hooks/use-will";
import { formatApplicationStatus, getStatusClassName } from "@/components/dashboard/trustees/will-status";

interface WillDetailsDialogProps {
  uuid: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-meristem-grey-150 py-3 last:border-0 dark:border-dark-500">
      <span className="shrink-0 text-sm text-meristem-grey-400 dark:text-dark-200">{label}</span>
      <span className="text-right text-sm font-medium text-meristem-grey-700 dark:text-white">{value || "—"}</span>
    </div>
  );
}

function StatusRow({ status }: { status: string }) {
  const label = formatApplicationStatus(status);
  return (
    <div className="flex items-center justify-between gap-4 border-b border-meristem-grey-150 py-3 last:border-0 dark:border-dark-500">
      <span className="shrink-0 text-sm text-meristem-grey-400 dark:text-dark-200">Status</span>
      <span
        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusClassName(label)}`}
      >
        {label}
      </span>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-meristem-grey-650 dark:text-white">{title}</h3>
      <div className="rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">{children}</div>
    </div>
  );
}

export function WillDetailsDialog({ uuid, open, onOpenChange }: WillDetailsDialogProps) {
  const { data, isLoading } = useWillApplication(uuid);
  const application = data?.data;

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[480px]">
        <SideDialogHeader showBack={false} showClose onClose={() => onOpenChange(false)}>
          <></>
        </SideDialogHeader>
        <SideDialogBody>
          {isLoading || !application ? (
            <div className="flex justify-center py-10">
              <Spinner className="size-6" />
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Simple Will</h2>
                <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">Will ID: {application.uuid}</p>
              </div>

              <DetailSection title="Application">
                <StatusRow status={application.applicationStatus} />
                <DetailRow label="Fee Amount" value={`₦${application.feeAmount.toLocaleString()}`} />
                <DetailRow label="Keep Copy" value={application.keepCopy ? "Yes" : "No"} />
              </DetailSection>

              {application.personalInfo && (
                <DetailSection title="Personal Information">
                  <DetailRow
                    label="Full Name"
                    value={[application.personalInfo.title, application.personalInfo.firstName, application.personalInfo.surname]
                      .filter(Boolean)
                      .join(" ")}
                  />
                  <DetailRow label="Address" value={application.personalInfo.address} />
                  <DetailRow label="Phone Number" value={application.personalInfo.phoneNumber} />
                  <DetailRow label="Email" value={application.personalInfo.email} />
                  <DetailRow label="Marital Status" value={application.personalInfo.maritalStatus} />
                  <DetailRow label="Means of Identification" value={application.personalInfo.meansOfIdentification} />
                </DetailSection>
              )}

              {application.assetDetails && (
                <DetailSection title="Asset Details">
                  <DetailRow label="PFA" value={application.assetDetails.pfa} />
                  <DetailRow label="RSA Number" value={application.assetDetails.rsaNumber} />
                </DetailSection>
              )}

              {application.bankDetails && application.bankDetails.length > 0 && (
                <DetailSection title="Bank Details">
                  {application.bankDetails.map((bank) => (
                    <DetailRow key={bank.id} label={bank.bankName} value={bank.accountNumber} />
                  ))}
                </DetailSection>
              )}

              {application.shares && application.shares.length > 0 && (
                <DetailSection title="Shares">
                  {application.shares.map((share) => (
                    <DetailRow key={share.id} label={share.shareName} value={share.shareholderName} />
                  ))}
                </DetailSection>
              )}

              {application.executors && application.executors.length > 0 && (
                <DetailSection title="Will Executor(s)">
                  {application.executors.map((executor) => (
                    <DetailRow key={executor.id} label={executor.executorName} value={executor.phoneNumber} />
                  ))}
                </DetailSection>
              )}

              {application.beneficiaries && application.beneficiaries.length > 0 && (
                <DetailSection title="Beneficiaries">
                  {application.beneficiaries.map((beneficiary) => (
                    <DetailRow key={beneficiary.id} label={beneficiary.fullName} value={beneficiary.relationship} />
                  ))}
                </DetailSection>
              )}
            </div>
          )}
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
