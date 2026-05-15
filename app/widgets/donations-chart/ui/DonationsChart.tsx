import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Skeleton } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { useGetDonationChartQuery } from "~/entities/donation";
import { formatCompactNumber } from "~/shared/lib/format";
import { useAppSelector } from "~/store/hooks";

type Period = "6M" | "1Y";

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-white">
        ${payload[0].value.toLocaleString()}
      </p>
    </div>
  );
}

export function DonationsChart() {
  const [period, setPeriod] = useState<Period>("6M");
  const { data, isLoading, isError } = useGetDonationChartQuery({ period });
  const theme = useAppSelector((state) => state.theme.mode);
  const isDark = theme === "dark";

  const chartData = useMemo(() => data ?? [], [data]);

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-1">
        <div>
          <CardTitle>Donations Over Time</CardTitle>
          <CardDescription className="mt-0.5">Monthly donation trends</CardDescription>
        </div>
        <div className="flex items-center gap-0.5 rounded-xl bg-gray-100/80 dark:bg-slate-700/50 p-[3px]">
          {(["6M", "1Y"] as const).map((p) => (
            <button
              key={p}
              className={cn(
                "relative rounded-lg px-3.5 py-[5px] text-xs font-semibold transition-all duration-200",
                period === p
                  ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
              )}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[280px] w-full rounded-xl" />
        ) : isError ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-red-500">
            Failed to load chart data
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 10, right: 4, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="donationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#f0f0f0"} vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: isDark ? "#64748b" : "#9ca3af", fontWeight: 500 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: isDark ? "#64748b" : "#9ca3af", fontWeight: 500 }}
                tickFormatter={(v: number) => `$${formatCompactNumber(v)}`}
                dx={-4}
                width={56}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#22c55e", strokeWidth: 1, strokeDasharray: "4 4" }} />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#22c55e"
                strokeWidth={2.5}
                fill="url(#donationGradient)"
                dot={{ fill: "#22c55e", strokeWidth: 2.5, r: 4, stroke: isDark ? "#1e293b" : "#fff" }}
                activeDot={{ r: 6, stroke: "#22c55e", strokeWidth: 2.5, fill: isDark ? "#1e293b" : "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
