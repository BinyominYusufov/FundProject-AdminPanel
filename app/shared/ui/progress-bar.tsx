import { cn } from "~/shared/lib/cn";

interface ProgressBarProps {
  raised: number;
  goal: number;
  showLabels?: boolean;
  className?: string;
}

function formatAmount(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

export function ProgressBar({ raised, goal, showLabels = true, className }: ProgressBarProps) {
  const safeGoal = goal > 0 ? goal : 1;
  const pct = Math.min(100, Math.max(0, (raised / safeGoal) * 100));
  return (
    <div className={cn("w-full", className)}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700/60">
        <div
          className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabels && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {pct.toFixed(1)}% funded
          </span>
          <span className="tabular-nums">
            ${formatAmount(raised)} <span className="text-gray-400">/ ${formatAmount(goal)}</span>
          </span>
        </div>
      )}
    </div>
  );
}
