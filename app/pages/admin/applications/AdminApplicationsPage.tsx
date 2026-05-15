import { useCallback, useEffect, useState } from "react";
import { Loader2, ChevronDown } from "lucide-react";
import apiService, {
  apiErrorMessage,
  type AdminApplicationRow,
} from "~/shared/api/services";
import {
  Button,
  Pagination,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  confirmDialog,
  toast,
} from "~/shared/ui";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type Filter = "all" | "pending" | "approved" | "rejected";

export default function AdminApplicationsPage() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const [rows, setRows] = useState<AdminApplicationRow[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.admin.listApplications(page);
      setRows(data.results);
      setHasNext(!!data.next);
      setHasPrev(!!data.previous);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load applications"));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  async function approve(row: AdminApplicationRow) {
    setActingId(row.id);
    try {
      await apiService.admin.approveApplication(row.id);
      toast.success(`Approved ${row.fund_name}`);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to approve"));
    } finally {
      setActingId(null);
    }
  }

  async function reject(row: AdminApplicationRow) {
    const ok = await confirmDialog({
      title: `Reject application?`,
      description: `Reject the application "${row.fund_name}" from ${row.name}.`,
      confirmLabel: "Reject",
      variant: "destructive",
    });
    if (!ok) return;
    setActingId(row.id);
    try {
      await apiService.admin.rejectApplication(row.id);
      toast.success(`Rejected ${row.fund_name}`);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to reject"));
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Fund Applications</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
            Review and process applications
          </p>
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <SelectTrigger className="h-9 w-[160px]">
            <SelectValue />
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        ) : error ? (
          <div className="py-16 text-center text-sm text-red-500">{error}</div>
        ) : visible.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">No applications</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Fund name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => {
                  const acting = actingId === row.id;
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="tabular-nums text-gray-500">{row.id}</TableCell>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell className="text-gray-600 dark:text-slate-300">{row.email}</TableCell>
                      <TableCell className="text-gray-600 dark:text-slate-300">{row.phone}</TableCell>
                      <TableCell>{row.fund_name}</TableCell>
                      <TableCell>
                        <StatusBadge status={row.status} />
                      </TableCell>
                      <TableCell className="text-gray-500">{formatDate(row.created_at)}</TableCell>
                      <TableCell className="text-right">
                        {acting ? (
                          <Loader2 className="ml-auto h-4 w-4 animate-spin text-gray-400" />
                        ) : row.status === "pending" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button size="sm" onClick={() => approve(row)}>
                              Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => reject(row)}>
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination
              page={page}
              hasNext={hasNext}
              hasPrev={hasPrev}
              onPageChange={setPage}
              disabled={loading}
            />
          </>
        )}
      </div>
    </div>
  );
}
