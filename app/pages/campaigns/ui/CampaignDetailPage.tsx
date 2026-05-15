import { Link, useParams, useNavigate } from "react-router";
import {
  ArrowLeft, Heart, Users as UsersIcon, Calendar, MapPin,
  TrendingUp, Loader2, Trash2,
} from "lucide-react";
import { Badge, Button, Avatar, AvatarFallback, Skeleton, Separator } from "~/shared/ui";
import { formatCurrency, formatNumber, formatRelativeTime } from "~/shared/lib/format";
import {
  useGetCampaignByIdQuery,
  useUpdateCampaignStatusMutation,
  useDeleteCampaignMutation,
  type Campaign,
} from "~/entities/campaign";

const statusVariant: Record<string, "success" | "warning" | "info" | "secondary"> = {
  active: "success",
  pending: "warning",
  completed: "info",
  rejected: "destructive" as "secondary",
};

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetCampaignByIdQuery(id!);
  const [updateStatus, { isLoading: isUpdating }] = useUpdateCampaignStatusMutation();
  const [deleteCampaign, { isLoading: isDeleting }] = useDeleteCampaignMutation();

  const isBusy = isUpdating || isDeleting;

  async function handleStatusChange(status: Campaign["status"]) {
    await updateStatus({ id: id!, status });
  }

  async function handleDelete() {
    await deleteCampaign(id!);
    navigate("/campaigns");
  }

  if (isLoading) return <DetailSkeleton />;

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <Link to="/campaigns" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to campaigns
        </Link>
        <div className="rounded-2xl border border-red-200/60 bg-red-50 p-12 text-center text-sm text-red-600 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-400">
          Campaign not found or failed to load.
        </div>
      </div>
    );
  }

  const { campaign, donors, updates } = data;
  const progress = campaign.goal > 0 ? Math.min((campaign.raised / campaign.goal) * 100, 100) : 0;

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        to="/campaigns"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to campaigns
      </Link>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-100 via-teal-50 to-blue-100 dark:from-emerald-900/30 dark:via-teal-900/20 dark:to-blue-900/30">
        <div className="flex h-[200px] items-center justify-center md:h-[240px]">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25">
            <Heart className="h-9 w-9 text-white fill-white" />
          </div>
        </div>
      </div>

      {/* Title section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant[campaign.status]}>
              {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
            </Badge>
            <Badge variant="outline" className="border-gray-200 text-gray-600 dark:border-slate-600 dark:text-slate-300">
              {campaign.category}
            </Badge>
          </div>
          <h1 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">
            {campaign.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-gray-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <UsersIcon className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500" />
              Created by {campaign.createdBy}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500" />
              {new Date(campaign.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </span>
            {campaign.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gray-400 dark:text-slate-500" />
                {campaign.location}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isBusy && (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400 dark:text-slate-500" />
          )}

          {campaign.status === "active" && (
            <Button
              variant="outline"
              className="rounded-xl border-gray-200 dark:border-slate-600 text-[13px] font-medium h-10 px-5"
              onClick={() => handleStatusChange("pending")}
              disabled={isBusy}
            >
              Pause Campaign
            </Button>
          )}

          {campaign.status === "pending" && (
            <>
              <Button
                variant="outline"
                className="rounded-xl border-red-200 dark:border-red-500/30 text-red-600 hover:bg-red-50 text-[13px] font-medium h-10 px-5"
                onClick={() => handleStatusChange("rejected")}
                disabled={isBusy}
              >
                Reject
              </Button>
              <Button
                className="rounded-xl text-[13px] font-semibold h-10 px-6"
                onClick={() => handleStatusChange("active")}
                disabled={isBusy}
              >
                Approve
              </Button>
            </>
          )}

          {campaign.status === "active" && (
            <Button
              className="rounded-xl text-[13px] font-semibold h-10 px-6"
              onClick={() => handleStatusChange("completed")}
              disabled={isBusy}
            >
              Complete
            </Button>
          )}

          {campaign.status === "rejected" && (
            <Button
              className="rounded-xl text-[13px] font-semibold h-10 px-6"
              onClick={() => handleStatusChange("active")}
              disabled={isBusy}
            >
              Reactivate
            </Button>
          )}

          {campaign.status === "completed" && (
            <Button
              variant="outline"
              className="rounded-xl border-gray-200 dark:border-slate-600 text-[13px] font-medium h-10 px-5"
              onClick={() => handleStatusChange("active")}
              disabled={isBusy}
            >
              Reactivate
            </Button>
          )}

          <Button
            variant="outline"
            size="icon"
            className="rounded-xl border-red-200 dark:border-red-500/30 text-red-500 hover:bg-red-50 hover:text-red-600 h-10 w-10"
            onClick={handleDelete}
            disabled={isBusy}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Progress card */}
      <div className="rounded-2xl border border-gray-200/60 dark:border-slate-700/50 bg-gray-50/50 dark:bg-slate-800/50 p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[13px] text-gray-500 dark:text-slate-400">Raised</p>
            <p className="mt-0.5 text-[28px] font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">
              {formatCurrency(campaign.raised)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[13px] text-gray-500 dark:text-slate-400">Goal</p>
            <p className="mt-0.5 text-[22px] font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">
              {formatCurrency(campaign.goal)}
            </p>
          </div>
        </div>

        <div className="mt-4 h-[8px] w-full overflow-hidden rounded-full bg-gray-200/60 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            {progress.toFixed(1)}% funded
          </span>
          <span className="text-[13px] text-gray-500 dark:text-slate-400">
            {formatNumber(campaign.donorCount)} donors
          </span>
        </div>
      </div>

      {/* Description */}
      {campaign.description && (
        <div className="space-y-3">
          <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Campaign Description</h2>
          <p className="text-[14px] leading-relaxed text-gray-600 dark:text-slate-400">
            {campaign.description}
          </p>
        </div>
      )}

      {/* Donors + Updates grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Recent Donors */}
        <div className="lg:col-span-3 space-y-4">
          <div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Recent Donors</h2>
            <p className="text-[13px] text-gray-500 dark:text-slate-400">Latest contributions to this campaign</p>
          </div>

          {donors.length === 0 ? (
            <div className="rounded-2xl border border-gray-200/60 dark:border-slate-700/50 bg-white dark:bg-slate-800 p-8 text-center text-[13px] text-gray-400 dark:text-slate-500">
              No donations yet
            </div>
          ) : (
            <div className="space-y-2">
              {donors.map((donor) => (
                <div
                  key={donor.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-gray-200/60 dark:border-slate-700/50 bg-white dark:bg-slate-800 px-4 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]"
                >
                  <Avatar className="mt-0.5 h-9 w-9 shrink-0">
                    <AvatarFallback className="bg-emerald-500 text-[11px] font-bold text-white">
                      {donor.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-semibold text-gray-900 dark:text-white">{donor.name}</p>
                      <span className="shrink-0 text-[15px] font-bold tabular-nums text-emerald-600">
                        {formatCurrency(donor.amount)}
                      </span>
                    </div>
                    <p className="text-[12px] text-gray-400 dark:text-slate-500">
                      {formatRelativeTime(donor.timestamp)}
                    </p>
                    {donor.message && (
                      <p className="mt-1.5 text-[13px] italic text-gray-500 dark:text-slate-400">
                        &ldquo;{donor.message}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Updates timeline */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Updates</h2>
            <p className="text-[13px] text-gray-500 dark:text-slate-400">Campaign timeline</p>
          </div>

          {updates.length === 0 ? (
            <div className="rounded-2xl border border-gray-200/60 dark:border-slate-700/50 bg-white dark:bg-slate-800 p-8 text-center text-[13px] text-gray-400 dark:text-slate-500">
              No updates yet
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200/60 dark:border-slate-700/50 bg-white dark:bg-slate-800 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
              <div className="relative space-y-6">
                {updates.map((update, idx) => (
                  <div key={update.id} className="relative pl-5">
                    {idx < updates.length - 1 && (
                      <div className="absolute left-[5px] top-[22px] h-[calc(100%+8px)] w-[1.5px] bg-gray-100 dark:bg-slate-700" />
                    )}
                    <div className="absolute left-0 top-[6px] h-[11px] w-[11px] rounded-full border-[2.5px] border-emerald-500 bg-white dark:bg-slate-800" />
                    <p className="text-[11px] font-medium text-emerald-600">
                      {formatRelativeTime(update.timestamp)}
                    </p>
                    <h3 className="mt-1 text-[14px] font-semibold text-gray-900 dark:text-white">
                      {update.title}
                    </h3>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-gray-500 dark:text-slate-400">
                      {update.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-5 w-36 rounded-lg" />
      <Skeleton className="h-[200px] w-full rounded-2xl" />
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-8 w-72 rounded-lg" />
        <Skeleton className="h-4 w-96 rounded-lg" />
      </div>
      <Skeleton className="h-[140px] w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-3">
          <Skeleton className="h-6 w-32 rounded-lg" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[72px] w-full rounded-2xl" />
          ))}
        </div>
        <div className="lg:col-span-2 space-y-3">
          <Skeleton className="h-6 w-24 rounded-lg" />
          <Skeleton className="h-[200px] w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
