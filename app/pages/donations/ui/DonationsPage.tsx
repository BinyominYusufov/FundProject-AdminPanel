import { useState, useMemo } from "react";
import { Search, TrendingUp, Filter, Download, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Badge, Skeleton, Button,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { formatCurrency } from "~/shared/lib/format";
import {
  useGetDonationsQuery,
  useGetDonationStatsQuery,
  type Donation,
} from "~/entities/donation";

const PAGE_SIZE = 8;

const statusConfig: Record<Donation["status"], { variant: "success" | "warning" | "destructive"; label: string }> = {
  completed: { variant: "success", label: "Completed" },
  pending: { variant: "warning", label: "Pending" },
  failed: { variant: "destructive", label: "Failed" },
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    + " " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function DonationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isError, isFetching } = useGetDonationsQuery({
    page: currentPage,
    search: search.trim() || undefined,
  });
  const { data: stats, isLoading: statsLoading } = useGetDonationStatsQuery();

  const donations = data?.donations ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const filtered = useMemo(() => {
    let result = [...donations];
    if (statusFilter !== "all") result = result.filter((d) => d.status === statusFilter);
    if (methodFilter !== "all") result = result.filter((d) => d.method === methodFilter);
    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return result;
  }, [donations, statusFilter, methodFilter]);

  const rangeStart = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, totalCount);

  const kpiCards = [
    {
      label: "Today's Donations",
      amount: stats?.today.amount ?? 0,
      count: stats?.today.count ?? 0,
      change: stats?.today.change ?? 0,
      accent: "bg-emerald-50 text-emerald-600",
      iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
    },
    {
      label: "This Week",
      amount: stats?.week.amount ?? 0,
      count: stats?.week.count ?? 0,
      change: stats?.week.change ?? 0,
      accent: "bg-blue-50 text-blue-600",
      iconBg: "bg-blue-100 dark:bg-blue-500/15",
    },
    {
      label: "This Month",
      amount: stats?.month.amount ?? 0,
      count: stats?.month.count ?? 0,
      change: stats?.month.change ?? 0,
      accent: "bg-emerald-50 text-emerald-600",
      iconBg: "bg-emerald-100 dark:bg-emerald-500/15",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Transaction History</h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">View and manage all donation transactions</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" className="rounded-xl border-gray-200 dark:border-slate-600 text-[13px] font-medium h-9 px-4 gap-2">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </Button>
          <Button className="rounded-xl text-[13px] font-semibold h-9 px-4 gap-2">
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[130px] rounded-2xl" />
            ))
          : kpiCards.map((card) => (
              <div
                key={card.label}
                className={cn(
                  "rounded-2xl border border-gray-200/60 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]",
                  card.accent.includes("blue") ? "bg-blue-50/40 dark:bg-blue-500/5" : "bg-white dark:bg-slate-800"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", card.iconBg)}>
                    <TrendingUp className="h-4.5 w-4.5 text-current" />
                  </div>
                  <span className="text-[12px] font-semibold text-emerald-500">
                    +{card.change}%
                  </span>
                </div>
                <p className="mt-3 text-[13px] text-gray-500 dark:text-slate-400">{card.label}</p>
                <p className="mt-0.5 text-[24px] font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">
                  {formatCurrency(card.amount)}
                </p>
                <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">
                  {card.count} transactions
                </p>
              </div>
            ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
          <input
            placeholder="Search transactions..."
            className="flex h-9 w-full rounded-lg border border-gray-200/60 bg-white pl-9 pr-3 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-300 dark:bg-slate-800 dark:border-slate-700/50 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500/30 sm:w-56"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); }}>
          <SelectTrigger className="h-9 w-full sm:w-[130px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:bg-slate-800 dark:border-slate-700/50">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v); }}>
          <SelectTrigger className="h-9 w-full sm:w-[140px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:bg-slate-800 dark:border-slate-700/50">
            <SelectValue placeholder="All Methods" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Methods</SelectItem>
            <SelectItem value="Credit Card">Credit Card</SelectItem>
            <SelectItem value="PayPal">PayPal</SelectItem>
            <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
            <SelectItem value="Apple Pay">Apple Pay</SelectItem>
            <SelectItem value="Google Pay">Google Pay</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-gray-200/60 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/50 dark:bg-slate-800 dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[52px] w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-sm text-red-500">Failed to load transactions</div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-400 dark:text-slate-500">No transactions found</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-b border-gray-100 dark:bg-slate-800/50 dark:hover:bg-slate-800/50 dark:border-slate-700/50">
                  <TableHead className="w-[14%]">Transaction ID</TableHead>
                  <TableHead className="w-[15%]">Donor</TableHead>
                  <TableHead className="w-[20%]">Campaign</TableHead>
                  <TableHead className="w-[10%]">Amount</TableHead>
                  <TableHead className="w-[18%]">Date & Time</TableHead>
                  <TableHead className="w-[12%]">Method</TableHead>
                  <TableHead className="w-[11%]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((d) => (
                  <TableRow key={d.id} className={cn(isFetching && "opacity-70")}>
                    <TableCell className="text-[13px] font-medium text-gray-500 dark:text-slate-400">
                      {d.transactionId}
                    </TableCell>
                    <TableCell className="font-semibold text-gray-900 dark:text-white">
                      {d.donorName}
                    </TableCell>
                    <TableCell className="text-gray-500 dark:text-slate-400">
                      {d.campaignName}
                    </TableCell>
                    <TableCell className="tabular-nums font-bold text-emerald-600">
                      {formatCurrency(d.amount)}
                    </TableCell>
                    <TableCell className="text-[13px] text-gray-500 dark:text-slate-400">
                      {formatDateTime(d.date)}
                    </TableCell>
                    <TableCell className="text-[13px] text-gray-500 dark:text-slate-400">
                      {d.method}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusConfig[d.status].variant}>
                        {statusConfig[d.status].label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100/60 px-5 py-3 dark:border-slate-700/50">
                <p className="text-[13px] text-gray-500 dark:text-slate-400">
                  Showing {rangeStart}–{rangeEnd} of {totalCount}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1 || isFetching}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="h-8 w-8 rounded-lg border-gray-200/60 p-0 dark:border-slate-700/50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages || isFetching}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="h-8 w-8 rounded-lg border-gray-200/60 p-0 dark:border-slate-700/50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
