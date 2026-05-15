import { useState, useMemo } from "react";
import { Search, Loader2 } from "lucide-react";
import {
  Badge,
  Skeleton,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "~/shared/ui";
import {
  useGetVerificationsQuery,
  useApproveVerificationMutation,
  useRejectVerificationMutation,
  type Verification,
} from "~/entities/verification";

const statusVariant: Record<Verification["status"], "warning" | "success" | "destructive"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function HelpApplicationsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching } = useGetVerificationsQuery({
    page,
    search: search.trim() || undefined,
  });
  const [approve, { isLoading: approving }] = useApproveVerificationMutation();
  const [reject, { isLoading: rejecting }] = useRejectVerificationMutation();

  const items = data?.items ?? [];

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.fund_name.toLowerCase().includes(q),
    );
  }, [items, search]);

  const busyId = approving || rejecting ? true : false;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
          Help form applications
        </h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Review submissions from the public help form ({data?.totalCount ?? 0} total)
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
        <input
          placeholder="Search by name, email, or fund..."
          className="flex h-10 w-full rounded-xl border border-gray-200/60 bg-white pl-10 pr-4 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-300 dark:border-slate-700/50 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-sm text-red-600 dark:text-red-400">
            Failed to load applications
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-400 dark:text-slate-500">
            No applications found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Fund</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id} className={isFetching ? "opacity-70" : undefined}>
                  <TableCell className="font-medium text-gray-900 dark:text-white">
                    {row.name}
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-slate-400">{row.email}</TableCell>
                  <TableCell className="text-gray-500 dark:text-slate-400">{row.phone}</TableCell>
                  <TableCell className="text-gray-600 dark:text-slate-300">{row.fund_name}</TableCell>
                  <TableCell className="text-gray-500 dark:text-slate-400">
                    {formatDate(row.created_at)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {row.status === "pending" ? (
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          className="h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white"
                          disabled={busyId}
                          onClick={() => approve(row.id)}
                        >
                          {approving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Approve"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-lg border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10"
                          disabled={busyId}
                          onClick={() => reject(row.id)}
                        >
                          {rejecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Reject"}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[13px] text-gray-400 dark:text-slate-500">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {data && data.totalCount > 20 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page * 20 >= data.totalCount || isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
