export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function toAmountNumber(digits: string): number {
  const n = parseInt(digits || "0", 10);
  return Number.isFinite(n) ? n : 0;
}

export function formatNaira(value: number | string): string {
  const n = typeof value === "string" ? toAmountNumber(value) : value;
  return `₦${n.toLocaleString("en-US")}`;
}
