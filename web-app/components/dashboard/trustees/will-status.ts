export function formatApplicationStatus(status: string | undefined): string {
  if (!status) return "In Progress";
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function getStatusClassName(status: string): string {
  if (status === "Completed") {
    return "bg-meristem-grey-100 text-meristem-grey-500 dark:bg-dark-600 dark:text-dark-200";
  }
  if (status === "Draft") {
    return "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400";
  }
  return "bg-msbl-green-25 text-msbl-green-75 dark:bg-msbl-green/10 dark:text-msbl-green";
}
