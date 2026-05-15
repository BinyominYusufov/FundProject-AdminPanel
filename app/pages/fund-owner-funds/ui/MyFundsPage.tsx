import { useMemo } from "react";
import { useNavigate } from "react-router";
import {
  Plus,
  Wallet,
  AlertTriangle,
  ArrowRight,
  MapPin,
  FileText,
  Calendar,
} from "lucide-react";
import { useAppSelector } from "~/store/hooks";
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Skeleton } from "~/shared/ui";
import { formatCurrency, formatRelativeTime } from "~/shared/lib/format";
import { cn } from "~/shared/lib/cn";
import { Tooltip, TooltipTrigger, TooltipContent } from "~/shared/ui";
import { useGetMyFundsQuery } from "~/entities/fund-owner";
import type { Fund } from "~/features/fund-owner";

export default function MyFundsPage() {
  const navigate = useNavigate();
  const { isProfileComplete, isVerified } = useAppSelector((s) => s.fundOwnerProfile.profile);
  const { funds: localFunds } = useAppSelector((s) => s.fundOwnerFunds);
  const canCreateFund = isProfileComplete && isVerified;

  const { data: apiFunds, isLoading } = useGetMyFundsQuery();

  // Merge API-backed funds with locally created drafts (richer fields not yet on backend).
  const funds: Fund[] = useMemo(() => {
    const fromApi: Fund[] = (apiFunds?.items ?? []).map((row) => {
      const local = localFunds.find((f) => f.name === row.name);
      return {
        id: String(row.id),
        name: row.name,
        description: local?.description ?? "",
        targetAmount: local?.targetAmount ?? 0,
        collectedAmount: local?.collectedAmount ?? 0,
        location: local?.location ?? "",
        documentName: local?.documentName ?? "",
        createdAt: row.created_at,
      };
    });
    const apiNames = new Set(fromApi.map((f) => f.name));
    const onlyLocal = localFunds.filter((f) => !apiNames.has(f.name));
    return [...fromApi, ...onlyLocal];
  }, [apiFunds, localFunds]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Funds</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            {funds.length} fund{funds.length !== 1 ? "s" : ""} created
          </p>
        </div>
        {canCreateFund ? (
          <Button
            onClick={() => navigate("/dashboard/add-fund")}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Fund
          </Button>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button
                  disabled
                  className="rounded-xl opacity-50 cursor-not-allowed"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Fund
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>Complete profile and verify your organization to create funds</p>
            </TooltipContent>
          </Tooltip>
        )}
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
                  ? "Fill in all required profile fields in Settings."
                  : "Upload a verification document in Settings."}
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

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[200px] rounded-2xl" />
          ))}
        </div>
      ) : funds.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-slate-800 mb-4">
              <Wallet className="h-8 w-8 text-gray-400 dark:text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No funds yet</h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-sm">
              {canCreateFund
                ? "Create your first fund to start collecting donations and making a difference."
                : "Complete your profile and get verified to start creating funds."}
            </p>
            {canCreateFund && (
              <Button
                onClick={() => navigate("/dashboard/add-fund")}
                className="mt-6 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Create Your First Fund
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {funds.map((fund) => {
            const progress = fund.targetAmount > 0
              ? (fund.collectedAmount / fund.targetAmount) * 100
              : 0;
            const remaining = Math.max(0, fund.targetAmount - fund.collectedAmount);

            return (
              <Card key={fund.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{fund.name}</CardTitle>
                    <Badge variant={progress >= 100 ? "success" : "info"}>
                      {progress >= 100 ? "Funded" : "Active"}
                    </Badge>
                  </div>
                  {fund.description && (
                    <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {fund.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(fund.collectedAmount)}
                      </span>
                      <span className="text-gray-500 dark:text-slate-400">
                        of {formatCurrency(fund.targetAmount)}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-gray-100 dark:bg-slate-700">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          progress >= 100 ? "bg-emerald-500" : progress >= 50 ? "bg-blue-500" : "bg-amber-500"
                        )}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
                        {progress.toFixed(1)}% funded
                      </span>
                      <span className="text-xs text-gray-400 dark:text-slate-500">
                        {formatCurrency(remaining)} remaining
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2 border-t border-gray-100 dark:border-slate-700/50">
                    {fund.location && (
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
                        <MapPin className="h-3 w-3" />
                        {fund.location}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-slate-400">
                      <FileText className="h-3 w-3" />
                      {fund.documentName}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500 ml-auto">
                      <Calendar className="h-3 w-3" />
                      {formatRelativeTime(fund.createdAt)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
