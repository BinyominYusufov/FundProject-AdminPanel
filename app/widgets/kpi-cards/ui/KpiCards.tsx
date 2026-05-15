import React from "react";
import { TrendingUp, TrendingDown, Heart, Users, AlertCircle } from "lucide-react";
import { Card, Skeleton } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { formatCurrency, formatNumber } from "~/shared/lib/format";
import { useGetKpiDataQuery } from "~/entities/donation";

interface KpiCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
  icon: React.ReactNode;
  iconBg: string;
}

const KpiCard = React.memo(function KpiCard({ title, value, change, changeType, icon, iconBg }: KpiCardProps) {
  return (
    <Card className="group transition-all duration-200 hover:shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_2px_12px_rgba(0,0,0,0.3)]">
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", iconBg)}>
            {icon}
          </div>
          <div
            className={cn(
              "flex items-center gap-1 rounded-full px-2 py-[3px] text-[11px] font-semibold leading-none",
              changeType === "positive" && "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
              changeType === "negative" && "bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400"
            )}
          >
            {changeType === "positive" ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {change}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-[26px] font-bold leading-8 tracking-tight text-gray-900 dark:text-white">{value}</p>
        </div>
      </div>
    </Card>
  );
});

function KpiCardSkeleton() {
  return (
    <Card>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-32" />
        </div>
      </div>
    </Card>
  );
}

export function KpiCards() {
  const { data, isLoading, isError } = useGetKpiDataQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <KpiCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-200/60 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 p-6 text-center text-sm text-red-600 dark:text-red-400">
        Failed to load dashboard metrics. Please try again.
      </div>
    );
  }

  const cards: KpiCardProps[] = [
    {
      title: "Total Donations",
      value: formatCurrency(data.totalDonations),
      change: `+${data.totalDonationsChange}%`,
      changeType: "positive",
      icon: <TrendingUp className="h-5 w-5 text-emerald-600" strokeWidth={2} />,
      iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      title: "Active Campaigns",
      value: formatNumber(data.activeCampaigns),
      change: `+${data.activeCampaignsNew} new`,
      changeType: "positive",
      icon: <Heart className="h-5 w-5 text-emerald-600" strokeWidth={2} />,
      iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      title: "Total Users",
      value: formatNumber(data.totalUsers),
      change: `+${formatNumber(data.totalUsersChange)}`,
      changeType: "positive",
      icon: <Users className="h-5 w-5 text-blue-600" strokeWidth={2} />,
      iconBg: "bg-blue-50 dark:bg-blue-500/10",
    },
    {
      title: "Pending Verifications",
      value: formatNumber(data.pendingVerifications),
      change: `${data.pendingVerificationsChange}`,
      changeType: "negative",
      icon: <AlertCircle className="h-5 w-5 text-amber-600" strokeWidth={2} />,
      iconBg: "bg-amber-50 dark:bg-amber-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <KpiCard key={card.title} {...card} />
      ))}
    </div>
  );
}
