import { cn } from "~/shared/lib/cn";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-200",
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  paused: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  completed: "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
  rejected: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  approved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  verified: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  blocked: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  failed: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  unverified: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
};

export interface StatusBadgeProps {
  status: string;
  className?: string;
  label?: string;
}

export function StatusBadge({ status, className, label }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const style = STATUS_STYLES[key] ?? STATUS_STYLES.draft;
  const text = label ?? status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-4",
        style,
        className
      )}
    >
      {text}
    </span>
  );
}
