import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Loader2, Pencil } from "lucide-react";
import apiService, {
  apiErrorMessage,
  type FundRow,
} from "~/shared/api/services";
import { Button, ProgressBar, StatusBadge } from "~/shared/ui";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function title(f: FundRow) {
  return f.title ?? f.name ?? "Untitled";
}

export default function FundDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [fund, setFund] = useState<FundRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiService.fundOwner.getFund(id!);
        if (!cancelled) setFund(data);
        if (!cancelled && !data) setError("Fund not found");
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err, "Failed to load fund"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error || !fund) {
    return (
      <div className="space-y-4">
        <Link to="/fund-owner/funds" className="text-sm text-emerald-600 hover:underline">
          ← Back to funds
        </Link>
        <div className="rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          {error ?? "Fund not available"}
        </div>
      </div>
    );
  }

  const goal = fund.goal_amount ?? 0;
  const raised = fund.raised_amount ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            to="/fund-owner/funds"
            className="inline-flex items-center gap-1 text-[13px] text-gray-500 hover:text-gray-700 dark:text-slate-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to funds
          </Link>
          <h1 className="mt-2 text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">
            {title(fund)}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={fund.status ?? "draft"} />
            {fund.category && <span className="text-[12px] capitalize text-gray-500">{fund.category}</span>}
          </div>
        </div>
        <Link to={`/fund-owner/funds/${fund.id}/edit`}>
          <Button>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </Link>
      </div>

      {fund.status === "rejected" && fund.rejection_reason && (
        <div className="rounded-xl border border-red-200/60 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          <p className="font-semibold">Rejection reason</p>
          <p className="mt-1 text-[13px]">{fund.rejection_reason}</p>
        </div>
      )}

      {goal > 0 && (
        <div className="rounded-2xl border border-gray-200/60 bg-white p-5 dark:border-slate-700/60 dark:bg-slate-900">
          <p className="text-[12px] font-medium uppercase tracking-wide text-gray-500 dark:text-slate-400">
            Fundraising progress
          </p>
          <p className="mt-2 text-[26px] font-bold tabular-nums text-gray-900 dark:text-white">
            ${raised.toLocaleString()}{" "}
            <span className="text-base font-medium text-gray-400">/ ${goal.toLocaleString()}</span>
          </p>
          <div className="mt-3">
            <ProgressBar raised={raised} goal={goal} showLabels />
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-200/60 bg-white p-5 dark:border-slate-700/60 dark:bg-slate-900">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Description</h2>
        <p className="mt-2 whitespace-pre-line text-[14px] text-gray-700 dark:text-slate-200">
          {fund.description?.trim() || <span className="text-gray-400">No description</span>}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Detail label="Country" value={fund.country} />
        <Detail label="City" value={fund.city} />
        <Detail label="Address" value={fund.address} className="sm:col-span-2" />
        <Detail label="Created" value={formatDate(fund.created_at)} />
        {fund.organization_name && (
          <Detail label="Organization" value={fund.organization_name} />
        )}
      </div>

      {fund.cover_image && (
        <div className="rounded-2xl border border-gray-200/60 bg-white p-5 dark:border-slate-700/60 dark:bg-slate-900">
          <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-slate-200">Cover image</p>
          <img src={fund.cover_image} alt={title(fund)} className="max-h-80 rounded-xl object-cover" />
        </div>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
  className,
}: {
  label: string;
  value?: string | null;
  className?: string;
}) {
  return (
    <div className={"rounded-2xl border border-gray-200/60 bg-white p-4 dark:border-slate-700/60 dark:bg-slate-900 " + (className ?? "")}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-[14px] text-gray-700 dark:text-slate-200">
        {value || <span className="text-gray-400">—</span>}
      </p>
    </div>
  );
}
