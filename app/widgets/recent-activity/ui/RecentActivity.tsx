import React from "react";
import { TrendingUp, Heart, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Skeleton } from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { formatCurrency, formatRelativeTime } from "~/shared/lib/format";
import { useGetRecentActivityQuery, type DonationActivity } from "~/entities/donation";

function ActivityIcon({ type }: { type: DonationActivity["type"] }) {
  const iconMap = {
    donation: { icon: TrendingUp, bg: "bg-emerald-50 dark:bg-emerald-500/10", color: "text-emerald-600 dark:text-emerald-400" },
    campaign_created: { icon: Heart, bg: "bg-blue-50 dark:bg-blue-500/10", color: "text-blue-600 dark:text-blue-400" },
    campaign_submitted: { icon: Clock, bg: "bg-amber-50 dark:bg-amber-500/10", color: "text-amber-600 dark:text-amber-400" },
  } as const;

  const config = iconMap[type];
  const Icon = config.icon;

  return (
    <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", config.bg)}>
      <Icon className={cn("h-[18px] w-[18px]", config.color)} strokeWidth={2} />
    </div>
  );
}

function ActivityDescription({ activity }: { activity: DonationActivity }) {
  switch (activity.type) {
    case "donation":
      return (
        <p className="text-[13.5px] text-gray-700 dark:text-slate-300">
          <span className="font-semibold text-gray-900 dark:text-white">{activity.userName}</span>
          {" donated to "}
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 cursor-pointer">{activity.campaignName}</span>
        </p>
      );
    case "campaign_created":
      return (
        <p className="text-[13.5px] text-gray-700 dark:text-slate-300">
          <span className="font-semibold text-gray-900 dark:text-white">{activity.userName}</span>
          {" created "}
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 cursor-pointer">{activity.campaignName}</span>
        </p>
      );
    case "campaign_submitted":
      return (
        <p className="text-[13.5px] text-gray-700 dark:text-slate-300">
          <span className="font-semibold text-gray-900 dark:text-white">{activity.userName}</span>
          {" submitted "}
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 cursor-pointer">{activity.campaignName}</span>
        </p>
      );
  }
}

const ActivityItem = React.memo(function ActivityItem({ activity }: { activity: DonationActivity }) {
  return (
    <div className="flex items-center gap-3.5 py-3.5">
      <ActivityIcon type={activity.type} />
      <div className="min-w-0 flex-1">
        <ActivityDescription activity={activity} />
        <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">
          {formatRelativeTime(activity.timestamp)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        {activity.amount ? (
          <span className="text-[14px] font-bold tabular-nums text-gray-900 dark:text-white">
            {formatCurrency(activity.amount)}
          </span>
        ) : activity.status ? (
          <Badge
            variant={
              activity.status === "approved" ? "success" :
              activity.status === "pending" ? "warning" : "destructive"
            }
          >
            {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
          </Badge>
        ) : null}
      </div>
    </div>
  );
});

function ActivitySkeleton() {
  return (
    <div className="flex items-center gap-3.5 py-3.5">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/4" />
      </div>
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
  );
}

export function RecentActivity() {
  const { data, isLoading, isError } = useGetRecentActivityQuery();

  return (
    <Card>
      <CardHeader className="pb-1">
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription className="mt-0.5">Latest donations and campaign updates</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="divide-y divide-gray-50 dark:divide-slate-700/50">
            {Array.from({ length: 5 }).map((_, i) => (
              <ActivitySkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="flex h-32 items-center justify-center text-sm text-red-500">
            Failed to load recent activity
          </div>
        ) : !data?.length ? (
          <div className="flex h-32 items-center justify-center text-sm text-gray-400 dark:text-slate-500">
            No recent activity
          </div>
        ) : (
          <div className="divide-y divide-gray-100/60 dark:divide-slate-700/50">
            {data.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
