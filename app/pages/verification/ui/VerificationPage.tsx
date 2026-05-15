import { useState, useMemo } from "react";
import { Link } from "react-router";
import { Search, Eye } from "lucide-react";
import {
  Badge,
  Skeleton,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "~/shared/ui";
import { useGetFundApplicationsQuery, type FundApplication } from "~/entities/fund-application";

const statusVariant: Record<FundApplication["status"], "warning" | "success" | "destructive"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

const statusLabel: Record<FundApplication["status"], string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function FundApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [search, setSearch] = useState("");

  const { data: applications, isLoading, isError, isFetching } = useGetFundApplicationsQuery(
    statusFilter === "all" ? undefined : { status: statusFilter }
  );

  const filtered = useMemo(() => {
    if (!applications) return [];
    if (!search) return applications;
    const q = search.toLowerCase();
    return applications.filter(
      (a) =>
        a.applicantName.toLowerCase().includes(q) ||
        a.fundName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q),
    );
  }, [applications, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
          Fund Applications
        </h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Review and manage fund applications
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
          <input
            placeholder="Search by name, fund, or email..."
            className="flex h-10 w-full rounded-xl border border-gray-200/60 bg-white pl-10 pr-4 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-300 dark:border-slate-700/50 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
        >
          <SelectTrigger className="h-10 w-full sm:w-[160px] rounded-xl border-gray-200/60 bg-white text-[13px] dark:bg-slate-800 dark:border-slate-700/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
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
            Failed to load fund applications
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-400 dark:text-slate-500">
            No fund applications found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant Name</TableHead>
                <TableHead>Fund Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((app) => (
                <TableRow key={app.id} className={isFetching ? "opacity-70" : undefined}>
                  <TableCell className="font-medium text-gray-900 dark:text-white">
                    {app.applicantName}
                  </TableCell>
                  <TableCell className="text-gray-600 dark:text-slate-300">
                    {app.fundName}
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-slate-400">
                    {app.email}
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-slate-400">
                    {app.phoneNumber}
                  </TableCell>
                  <TableCell className="text-gray-500 dark:text-slate-400">
                    {formatDate(app.submissionDate)}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={statusVariant[app.status]}>
                        {statusLabel[app.status]}
                      </Badge>
                      {app.emailSent === false && (
                        <Badge variant="warning" className="text-[11px]">
                          Email pending
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/applications/${app.id}`}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
