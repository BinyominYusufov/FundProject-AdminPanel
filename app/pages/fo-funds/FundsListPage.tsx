import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { Loader2, Plus, ExternalLink, Pencil, Lock } from "lucide-react";
import apiService, {
  apiErrorMessage,
  type FundRow,
} from "~/shared/api/services";
import {
  Button,
  Pagination,
  ProgressBar,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/shared/ui";
import { useAppSelector } from "~/store/hooks";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function fundTitle(f: FundRow) {
  return f.title ?? f.name ?? "Untitled";
}

export default function FundsListPage() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<FundRow[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isProfileComplete, loaded: sessionLoaded } = useAppSelector(
    (s) => s.fundOwnerSession
  );
  const canCreate = !sessionLoaded || isProfileComplete;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.fundOwner.listFunds(page);
      setRows(data.results);
      setCount(data.count);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load funds"));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(count / 20));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">My Funds</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
            Manage your fundraising campaigns
          </p>
        </div>
        {canCreate ? (
          <Link to="/fund-owner/funds/new">
            <Button>
              <Plus className="h-4 w-4" />
              New fund
            </Button>
          </Link>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button disabled>
                  <Lock className="h-4 w-4" />
                  New fund
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>Complete your profile to create a fund</TooltipContent>
          </Tooltip>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        ) : error ? (
          <div className="py-16 text-center text-sm text-red-500">{error}</div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">
            No funds yet.{" "}
            {canCreate ? (
              <Link to="/fund-owner/funds/new" className="text-emerald-600 hover:underline">
                Create one →
              </Link>
            ) : (
              <Link to="/fund-owner/profile" className="text-emerald-600 hover:underline">
                Complete your profile to create one →
              </Link>
            )}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Goal</TableHead>
                  <TableHead className="w-[200px]">Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((f) => {
                  const goal = f.goal_amount ?? 0;
                  const raised = f.raised_amount ?? 0;
                  return (
                    <TableRow key={f.id}>
                      <TableCell className="font-medium">{fundTitle(f)}</TableCell>
                      <TableCell className="capitalize text-gray-600 dark:text-slate-300">
                        {f.category ?? "—"}
                      </TableCell>
                      <TableCell className="font-semibold tabular-nums">
                        {goal > 0 ? `$${goal.toLocaleString()}` : "—"}
                      </TableCell>
                      <TableCell>
                        {goal > 0 ? (
                          <ProgressBar raised={raised} goal={goal} showLabels />
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={f.status ?? "draft"} />
                      </TableCell>
                      <TableCell className="text-gray-500">{formatDate(f.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/fund-owner/funds/${f.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Link
                            to={`/fund-owner/funds/${f.id}/edit`}
                            className="inline-flex h-8 items-center gap-1 rounded-md bg-emerald-500 px-3 text-xs font-medium text-white hover:bg-emerald-600"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />
          </>
        )}
      </div>
    </div>
  );
}
