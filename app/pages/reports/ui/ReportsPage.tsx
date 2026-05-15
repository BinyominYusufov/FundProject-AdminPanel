import { useState } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  DollarSign, Heart, Users, TrendingUp, Calendar, Download,
  FileText,
} from "lucide-react";
import { Button, Skeleton } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { formatCurrencySpaced, formatNumber } from "~/shared/lib/format";
import { useGetReportAnalyticsQuery } from "~/entities/donation";
import { useAppSelector } from "~/store/hooks";

const periods = ["Week", "Month", "Year"] as const;

const tickFill = (isDark: boolean) => (isDark ? "#64748b" : "#9ca3af");

export default function ReportsPage() {
  const [period, setPeriod] = useState<string>("Month");
  const theme = useAppSelector((state) => state.theme.mode);
  const isDark = theme === "dark";

  const { data: report, isLoading, isError } = useGetReportAnalyticsQuery();

  const tooltipContentStyle = {
    borderRadius: "12px",
    border: `1px solid ${isDark ? "#334155" : "#f3f4f6"}`,
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
    fontSize: "12px",
    backgroundColor: isDark ? "#1e293b" : "#fff",
    borderColor: isDark ? "#334155" : "#f3f4f6",
    color: isDark ? "#f1f5f9" : undefined,
  } as const;

  const kpiCards = report
    ? [
        {
          label: "Total Revenue",
          value: formatCurrencySpaced(report.totalRevenue),
          change: 0,
          icon: DollarSign,
          iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
          iconColor: "text-emerald-600",
        },
        {
          label: "Active Campaigns",
          value: String(report.activeCampaigns),
          change: 0,
          icon: Heart,
          iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
          iconColor: "text-emerald-600",
        },
        {
          label: "Total Donors",
          value: formatNumber(report.totalDonors),
          change: 0,
          icon: Users,
          iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
          iconColor: "text-emerald-600",
        },
        {
          label: "Avg. Donation",
          value: formatCurrencySpaced(report.avgDonation),
          change: 0,
          icon: TrendingUp,
          iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
          iconColor: "text-emerald-600",
        },
      ]
    : [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-[320px] w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="rounded-2xl border border-red-200/60 bg-red-50 p-8 text-center text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
        Failed to load reports. Please try again.
      </div>
    );
  }

  const donationTrends = report.donationTrends.map((d) => ({
    month: d.name,
    amount: d.revenue,
  }));

  const campaignBars = report.campaignPerformance.map((c) => ({
    category: c.name,
    revenue: c.donations,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Reports &amp; Analytics</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">Comprehensive insights and performance metrics</p>
        </div>
        <Button className="rounded-xl text-[13px] font-semibold h-9 px-4 gap-2 shrink-0">
          <Download className="h-3.5 w-3.5" />
          Export Report
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-[13px] text-gray-500 dark:text-slate-400">
          <Calendar className="h-4 w-4" />
          <span>Time Period:</span>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-gray-100/60 p-1 dark:bg-slate-700/50">
          {periods.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={cn(
                "rounded-lg px-4 py-1.5 text-[13px] font-medium transition-all",
                period === p
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-gray-200/60 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]"
          >
            <div className="flex items-center justify-between">
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", card.iconBg)}>
                <card.icon className={cn("h-5 w-5", card.iconColor)} />
              </div>
              <span className="text-[12px] font-semibold text-emerald-500">
                +{card.change}%
              </span>
            </div>
            <p className="mt-3 text-[12px] text-gray-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-0.5 text-[24px] font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200/60 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Donation Trends</h2>
              <p className="mt-0.5 text-[12px] text-gray-500 dark:text-slate-400">Monthly donation amounts</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={donationTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#f0f0f0"} vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: tickFill(isDark) }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: tickFill(isDark) }}
              />
              <Tooltip contentStyle={tooltipContentStyle} />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: "#3b82f6", r: 4, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-gray-200/60 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Campaign Performance</h2>
              <p className="mt-0.5 text-[12px] text-gray-500 dark:text-slate-400">Donations by campaign</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <Heart className="h-4 w-4 text-emerald-500" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={campaignBars}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#f0f0f0"} vertical={false} />
              <XAxis
                dataKey="category"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: tickFill(isDark) }}
                angle={-25}
                textAnchor="end"
                height={50}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: tickFill(isDark) }}
              />
              <Tooltip
                contentStyle={tooltipContentStyle}
                formatter={((value: unknown) => [formatCurrencySpaced(Number(value)), "Amount"]) as never}
              />
              <Bar dataKey="revenue" fill="#22c55e" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2 rounded-2xl border border-gray-200/60 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Donation summary</h2>
              <p className="mt-0.5 text-[12px] text-gray-500 dark:text-slate-400">From loaded transactions</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={report.donationTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {report.donationTypes.map((entry) => (
                    <Cell key={entry.name} fill={entry.color ?? "#64748b"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipContentStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap items-center gap-6 text-[13px]">
              {report.donationTypes.map((t) => (
                <div key={t.name} className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.color ?? "#64748b" }} />
                  <span className="font-medium text-gray-700 dark:text-slate-300">
                    {t.name}: {t.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-gray-200/60 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Top Performing Campaigns</h2>
              <p className="mt-0.5 text-[12px] text-gray-500 dark:text-slate-400">By amount from sampled donations</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-50 dark:bg-slate-700">
              <FileText className="h-4 w-4 text-gray-400 dark:text-slate-500" />
            </div>
          </div>

          <div className="space-y-5">
            {report.topCampaigns.map((c) => {
              const maxRaised = Math.max(...report.topCampaigns.map((x) => x.raised), 1);
              const pct = Math.round((c.raised / maxRaised) * 100);
              return (
                <div key={c.name}>
                  <div className="flex items-center justify-between">
                    <p className="text-[14px] font-semibold text-gray-900 dark:text-white">{c.name}</p>
                    <span className="text-[12px] font-bold text-emerald-600 shrink-0 ml-3">{pct}%</span>
                  </div>
                  <div className="mt-1 text-[12px] text-gray-400 dark:text-slate-500">
                    {formatCurrencySpaced(c.raised)} raised
                  </div>
                  <div className="mt-2 h-[6px] w-full overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-700 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
