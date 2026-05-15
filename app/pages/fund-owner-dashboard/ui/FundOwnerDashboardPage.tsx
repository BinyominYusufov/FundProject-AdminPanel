import { useNavigate } from "react-router";
import {
  Wallet,
  TrendingUp,
  Target,
  Clock,
  AlertTriangle,
  ArrowRight,
  Plus,
  Settings,
} from "lucide-react";
import { useAppSelector } from "~/store/hooks";
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from "~/shared/ui";
import { formatCurrency } from "~/shared/lib/format";
import { cn } from "~/shared/lib/cn";

export default function FundOwnerDashboardPage() {
  const navigate = useNavigate();
  const { isProfileComplete, isVerified } = useAppSelector((s) => s.fundOwnerProfile.profile);
  const { funds } = useAppSelector((s) => s.fundOwnerFunds);
  const canCreateFund = isProfileComplete && isVerified;

  const totalFunds = funds.length;
  const totalCollected = funds.reduce((sum, f) => sum + f.collectedAmount, 0);
  const totalTarget = funds.reduce((sum, f) => sum + f.targetAmount, 0);
  const totalRemaining = totalTarget - totalCollected;

  const recentActivity = funds
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const stats = [
    { label: "Total Funds", value: totalFunds.toString(), icon: Wallet, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
    { label: "Total Collected", value: formatCurrency(totalCollected), icon: TrendingUp, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-500/10" },
    { label: "Total Target", value: formatCurrency(totalTarget), icon: Target, color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-50 dark:bg-violet-500/10" },
    { label: "Remaining", value: formatCurrency(Math.max(0, totalRemaining)), icon: Clock, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Overview of your fund management
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canCreateFund ? (
            <Button
              onClick={() => navigate("/dashboard/add-fund")}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Fund
            </Button>
          ) : (
            <Button
              disabled
              className="rounded-xl opacity-50 cursor-not-allowed"
              title="Complete profile and verify your organization to create funds"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Fund
            </Button>
          )}
        </div>
      </div>

      {!canCreateFund && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/5 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">
              Complete profile and verify your organization to create funds
            </p>
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-500">
              {!isProfileComplete && !isVerified
                ? "Your profile is incomplete and your organization is not yet verified."
                : !isProfileComplete
                  ? "Your profile is incomplete. Fill in all required fields."
                  : "Your organization is not yet verified. Upload a verification document."}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/dashboard/settings")}
            className="shrink-0 rounded-lg border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/10"
          >
            Go to Settings
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", stat.bg)}>
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Funds</CardTitle>
            {funds.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/dashboard/my-funds")}
                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Wallet className="h-10 w-10 text-gray-300 dark:text-slate-600 mb-3" />
                <p className="text-sm font-medium text-gray-500 dark:text-slate-400">No funds created yet</p>
                <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                  {canCreateFund ? "Create your first fund to get started" : "Complete your profile to start creating funds"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((fund) => {
                  const progress = fund.targetAmount > 0 ? (fund.collectedAmount / fund.targetAmount) * 100 : 0;
                  return (
                    <div key={fund.id} className="flex items-center gap-3 rounded-xl bg-gray-50 dark:bg-slate-800 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-500/10">
                        <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{fund.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-gray-200 dark:bg-slate-700">
                            <div
                              className="h-full rounded-full bg-emerald-500"
                              style={{ width: `${Math.min(progress, 100)}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400 shrink-0">
                            {progress.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-gray-700 dark:text-slate-300 shrink-0">
                        {formatCurrency(fund.collectedAmount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-slate-800 p-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    isProfileComplete ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-amber-50 dark:bg-amber-500/10"
                  )}>
                    <Settings className={cn(
                      "h-4 w-4",
                      isProfileComplete ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                    )} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Profile</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">Organization details</p>
                  </div>
                </div>
                <Badge variant={isProfileComplete ? "success" : "warning"}>
                  {isProfileComplete ? "Complete" : "Incomplete"}
                </Badge>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-slate-800 p-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    isVerified ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-amber-50 dark:bg-amber-500/10"
                  )}>
                    <Target className={cn(
                      "h-4 w-4",
                      isVerified ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                    )} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Verification</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">Organization verification</p>
                  </div>
                </div>
                <Badge variant={isVerified ? "success" : "warning"}>
                  {isVerified ? "Verified" : "Not Verified"}
                </Badge>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-slate-800 p-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    canCreateFund ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-red-50 dark:bg-red-500/10"
                  )}>
                    <Plus className={cn(
                      "h-4 w-4",
                      canCreateFund ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                    )} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Fund Creation</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">Ability to create new funds</p>
                  </div>
                </div>
                <Badge variant={canCreateFund ? "success" : "destructive"}>
                  {canCreateFund ? "Unlocked" : "Locked"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
