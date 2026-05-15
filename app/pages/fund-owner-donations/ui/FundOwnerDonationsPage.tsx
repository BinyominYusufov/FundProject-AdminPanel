import { useState, useMemo } from "react";
import {
  Search,
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  ChevronLeft,
  ChevronRight,
  Download,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useAppSelector } from "~/store/hooks";
import {
  Badge,
  Button,
  Card,
  CardContent,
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
import { formatCurrency } from "~/shared/lib/format";
import { cn } from "~/shared/lib/cn";
import type { FundDonation } from "~/features/fund-owner";
import { useGetFundOwnerDonationsQuery } from "~/entities/fund-owner";

const PAGE_SIZE = 8;

const statusConfig: Record<FundDonation["status"], { variant: "success" | "warning" | "destructive"; label: string }> = {
  completed: { variant: "success", label: "Completed" },
  pending: { variant: "warning", label: "Pending" },
  failed: { variant: "destructive", label: "Failed" },
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
    " " +
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })
  );
}

export default function FundOwnerDonationsPage() {
  const { funds: localFunds } = useAppSelector((s) => s.fundOwnerFunds);

  const { data: apiDonations, isLoading } = useGetFundOwnerDonationsQuery();

  const donations: FundDonation[] = useMemo(() => {
    return (apiDonations?.items ?? []).map((row) => ({
      id: String(row.id),
      transactionId: `TXN-${row.id}`,
      donorName: row.donor_username,
      fundId: String(row.campaign),
      fundName: row.campaign_name,
      amount: row.amount,
      date: row.created_at,
      status: "completed",
      method: "Bank Transfer",
    }));
  }, [apiDonations]);

  const funds = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const d of donations) {
      map.set(d.fundId, { id: d.fundId, name: d.fundName });
    }
    for (const f of localFunds) {
      if (!map.has(f.id)) map.set(f.id, { id: f.id, name: f.name });
    }
    return [...map.values()];
  }, [donations, localFunds]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fundFilter, setFundFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let result = [...donations];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.donorName.toLowerCase().includes(q) ||
          d.fundName.toLowerCase().includes(q) ||
          d.transactionId.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") result = result.filter((d) => d.status === statusFilter);
    if (fundFilter !== "all") result = result.filter((d) => d.fundId === fundFilter);
    if (methodFilter !== "all") result = result.filter((d) => d.method === methodFilter);
    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return result;
  }, [donations, search, statusFilter, fundFilter, methodFilter]);

  const paginated = useMemo(
    () => filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    [filtered, page]
  );
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const completedDonations = donations.filter((d) => d.status === "completed");
  const totalReceived = completedDonations.reduce((s, d) => s + d.amount, 0);
  const pendingDonations = donations.filter((d) => d.status === "pending");
  const totalPending = pendingDonations.reduce((s, d) => s + d.amount, 0);
  const uniqueDonors = new Set(donations.map((d) => d.donorName)).size;

  const now = Date.now();
  const weekAgo = now - 7 * 24 * 3600000;
  const thisWeek = completedDonations.filter((d) => new Date(d.date).getTime() > weekAgo);
  const thisWeekAmount = thisWeek.reduce((s, d) => s + d.amount, 0);

  const kpiCards = [
    {
      label: "Total Received",
      value: formatCurrency(totalReceived),
      sub: `${completedDonations.length} transactions`,
      icon: DollarSign,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
      trend: "+12.5%",
      trendUp: true,
    },
    {
      label: "This Week",
      value: formatCurrency(thisWeekAmount),
      sub: `${thisWeek.length} transactions`,
      icon: TrendingUp,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-500/10",
      trend: "+8.3%",
      trendUp: true,
    },
    {
      label: "Pending",
      value: formatCurrency(totalPending),
      sub: `${pendingDonations.length} awaiting`,
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-500/10",
      trend: pendingDonations.length > 0 ? `${pendingDonations.length} pending` : "None",
      trendUp: false,
    },
    {
      label: "Unique Donors",
      value: uniqueDonors.toString(),
      sub: `across ${funds.length} fund${funds.length !== 1 ? "s" : ""}`,
      icon: Users,
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-500/10",
      trend: "+15%",
      trendUp: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
            Donations
          </h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
            Track all donations received across your funds
          </p>
        </div>
        <Button
          variant="outline"
          className="shrink-0 rounded-xl border-gray-200 dark:border-slate-600 text-[13px] font-medium h-9 px-4 gap-2"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", card.bg)}>
                  <card.icon className={cn("h-[18px] w-[18px]", card.color)} />
                </div>
                <span className={cn(
                  "flex items-center gap-0.5 text-[12px] font-semibold",
                  card.trendUp ? "text-emerald-500" : "text-amber-500"
                )}>
                  {card.trendUp ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {card.trend}
                </span>
              </div>
              <p className="text-[13px] text-gray-500 dark:text-slate-400">{card.label}</p>
              <p className="mt-0.5 text-[22px] font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-0.5 text-[12px] text-gray-400 dark:text-slate-500">{card.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
          <input
            placeholder="Search donors, funds, or TXN..."
            className="flex h-9 w-full rounded-lg border border-gray-200/60 bg-white pl-9 pr-3 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-300 dark:bg-slate-800 dark:border-slate-700/50 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500/30 sm:w-60"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>

        <Select
          value={fundFilter}
          onValueChange={(v) => {
            setFundFilter(v);
            setPage(0);
          }}
        >
          <SelectTrigger className="h-9 w-full sm:w-[180px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:bg-slate-800 dark:border-slate-700/50">
            <SelectValue placeholder="All Funds" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Funds</SelectItem>
            {funds.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(0);
          }}
        >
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

        <Select
          value={methodFilter}
          onValueChange={(v) => {
            setMethodFilter(v);
            setPage(0);
          }}
        >
          <SelectTrigger className="h-9 w-full sm:w-[150px] rounded-lg border-gray-200/60 bg-white text-[13px] dark:bg-slate-800 dark:border-slate-700/50">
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
          <div className="p-5 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[48px] w-full rounded-lg" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 dark:bg-slate-700 mb-4">
              <Wallet className="h-7 w-7 text-gray-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
              No donations yet
            </h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-xs">
              Donations will appear here once your funds start receiving contributions.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-400 dark:text-slate-500">
            No donations match your filters
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-b border-gray-100 dark:bg-slate-800/50 dark:hover:bg-slate-800/50 dark:border-slate-700/50">
                  <TableHead className="w-[13%]">Transaction</TableHead>
                  <TableHead className="w-[15%]">Donor</TableHead>
                  <TableHead className="w-[20%]">Fund</TableHead>
                  <TableHead className="w-[11%]">Amount</TableHead>
                  <TableHead className="w-[18%]">Date & Time</TableHead>
                  <TableHead className="w-[12%]">Method</TableHead>
                  <TableHead className="w-[11%]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="text-[13px] font-medium text-gray-500 dark:text-slate-400">
                      {d.transactionId}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          {d.donorName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <span className="font-semibold text-gray-900 dark:text-white truncate">
                          {d.donorName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-gray-600 dark:text-slate-300 truncate block max-w-[200px]">
                        {d.fundName}
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(d.amount)}
                    </TableCell>
                    <TableCell className="text-[13px] text-gray-500 dark:text-slate-400">
                      {formatDateTime(d.date)}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-md bg-gray-50 dark:bg-slate-700 px-2 py-0.5 text-[12px] font-medium text-gray-600 dark:text-slate-300">
                        {d.method}
                      </span>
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
                  Showing {page * PAGE_SIZE + 1}–
                  {Math.min((page + 1) * PAGE_SIZE, filtered.length)} of{" "}
                  {filtered.length}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    className="h-8 w-8 rounded-lg border-gray-200/60 p-0 dark:border-slate-700/50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const start = Math.max(0, Math.min(page - 2, totalPages - 5));
                    const pageNum = start + i;
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPage(pageNum)}
                        className={cn(
                          "h-8 w-8 rounded-lg p-0 text-[13px]",
                          pageNum === page
                            ? "bg-emerald-500 text-white hover:bg-emerald-600"
                            : "border-gray-200/60 dark:border-slate-700/50"
                        )}
                      >
                        {pageNum + 1}
                      </Button>
                    );
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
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
