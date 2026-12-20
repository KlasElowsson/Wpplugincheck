import type { PluginStatus } from "@/lib/types";

export function formatInstalls(value: number | null | undefined): string {
  if (value == null) return "Installs unknown";
  return `${formatInstallsShort(value)} installs`;
}

export function formatInstallsShort(value: number | null | undefined): string {
  if (value == null) return "—";
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M+`;
  }
  if (value >= 1000) return `${Math.round(value / 1000)}k+`;
  return `${value}+`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "Unknown";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function statusLabel(status: PluginStatus | string): string {
  if (status === "closed_security") return "Security Closure";
  if (status === "closed") return "Closed";
  if (status === "stale") return "Stale";
  return status;
}

export function statusClasses(status: PluginStatus | string): string {
  if (status === "closed_security") {
    return "bg-red-100 text-red-800 ring-red-200";
  }
  if (status === "closed") {
    return "bg-amber-100 text-amber-900 ring-amber-200";
  }
  return "bg-yellow-50 text-slate-700 ring-yellow-200";
}
