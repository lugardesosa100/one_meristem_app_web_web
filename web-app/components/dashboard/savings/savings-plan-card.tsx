"use client";

interface SavingsPlanDetail {
  label: string;
  value: string;
}

interface SavingsPlanCardProps {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  headline: string;
  headlineHighlight: string;
  details: SavingsPlanDetail[];
}

export function SavingsPlanCard({
  title = "Savings Plan",
  actionLabel = "Edit",
  onAction,
  headline,
  headlineHighlight,
  details,
}: SavingsPlanCardProps) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
          {title}
        </h4>
        {actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="text-xs font-light underline text-mwml-purple transition-colors hover:text-mwml-purple-700 dark:text-mwml-purple-400"
          >
            {actionLabel}
          </button>
        )}
      </div>

      <div className="mt-3 rounded-xl border p-1 border-meristem-grey-175 dark:border-dark-500">
        {/* Headline */}
        <div className="px-4 pb-3 pt-4">
          <p className="text-center text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
            {headline}{" "}
            <span >{headlineHighlight}</span>
          </p>
        </div>

        {/* Details row */}
        <div className="flex items-center bg-neutral border-0 rounded-lg px-4 py-3">
          {details.map((detail, index) => (
            <div key={detail.label} className="flex flex-1 items-center">
              <span className="flex-1 text-center text-xs font-normal text-meristem-grey-425 dark:text-meristem-grey-300">
                {detail.label}: <span className="text-meristem-grey-650 font-normal text-sm">{detail.value}</span>
              </span>
              {index < details.length - 1 && (
                <div className="h-4 w-px bg-meristem-grey-175 dark:bg-dark-500" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
