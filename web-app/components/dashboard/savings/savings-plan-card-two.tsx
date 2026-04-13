"use client";

import { Fragment } from "react";

interface SavingsPlanDetail {
  label: string;
  value: string;
}

interface SavingsPlanCardTwoProps {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Array of detail items rendered in a 2-column grid */
  details: SavingsPlanDetail[];
}

export function SavingsPlanCardTwo({
  title = "Savings Plan",
  actionLabel = "Edit",
  onAction,
  details,
}: SavingsPlanCardTwoProps) {
  // Split details into pairs (rows of 2)
  const rows: SavingsPlanDetail[][] = [];
  for (let i = 0; i < details.length; i += 2) {
    rows.push(details.slice(i, i + 2));
  }

  return (
    <div>
      {/* Title row */}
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

      {/* Details grid */}
      <div className="mt-3 flex flex-col gap-2 rounded-xl bg-neutral-50 p-1 dark:bg-dark-800">
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="grid grid-cols-[1fr_auto_1fr] items-center rounded-md bg-neutral dark:bg-meristem-grey-350/10"
          >
            {row.map((detail, colIndex) => (
              <Fragment key={detail.label}>
                {colIndex > 0 && (
                  <div className="h-5 w-px bg-meristem-grey-175 dark:bg-dark-500" />
                )}
                <div className={"px-3 py-2.5" + (colIndex === 0 ? "" : " text-right")}>
                  <p className={
                    "flex items-baseline gap-1 text-[11px] leading-tight text-neutral-700 dark:text-meristem-grey-300" +
                    (colIndex === 0 ? "" : " justify-end")
                  }>
                    {detail.label}:{" "}
                    <span className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">
                      {detail.value}
                    </span>
                  </p>
                </div>
              </Fragment>
            ))}
            {/* If odd number in last row, fill empty cell */}
            {row.length === 1 && <><div /><div /></>}
          </div>
        ))}
      </div>
    </div>
  );
}
