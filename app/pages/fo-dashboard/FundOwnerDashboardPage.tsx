import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router";
import {
  Wallet,
  CheckCircle2,
  DollarSign,
  Heart,
  ShieldCheck,
  Clock,
  Plus,
  Pencil,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import apiService, {
  apiErrorMessage,
  type FundOwnerProfile,
  type FundRow,
  type FundOwnerDonationRow,
} from "~/shared/api/services";
import {
  Button,
  Card,
  ProgressBar,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/shared/ui";
import { cn } from "~/shared/lib/cn";
import { formatCurrency, formatNumber } from "~/shared/lib/format";
import { useAppSelector } from "~/store/hooks";

// --- Sub-components ---

interface StatCardProps {
  title: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
  iconBg: string;
  loading?: boolean;
}

function StatCard({ title, value, subtext, icon, iconBg, loading }: StatCardProps) {
  return (
    <Card className="group transition-all duration-200 hover:shadow-lg dark:hover:shadow-emerald-500/5 border-none shadow-sm bg-white dark:bg-slate-900">
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm", iconBg)}>
            {icon}
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
             <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400">{title}</p>
          {loading ? (
            <Skeleton className="mt-1 h-7 w-32" />
          ) : (
            <p className="mt-1 text-[26px] font-bold leading-8 tracking-tight text-gray-900 dark:text-white">
              {value}
            </p>
          )}
          <p className="mt-1 text-[12px] text-gray-400 dark:text-slate-500">{subtext}</p>
        </div>
      </div>
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card className="border-none shadow-sm">
      <div className="p-5">
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <div className="mt-4 space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-32" />
        </div>
      </div>
    </Card>
  );
}

// --- Helpers ---

function formatDateShort(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function fundTitle(f: FundRow) {
  return f.title ?? f.name ?? "Untitled";
}

// --- Main Page Component ---

export default function FundOwnerDashboardPage() {
  const authUser = useAppSelector((s) => s.auth.user);
  const { isProfileComplete, loaded: sessionLoaded } = useAppSelector(
    (s) => s.fundOwnerSession
  );
  
  const [profile, setProfile] = useState<FundOwnerProfile | null>(null);
  const [funds, setFunds] = useState<FundRow[]>([]);
  const [fundsCount, setFundsCount] = useState(0);
  const [donations, setDonations] = useState<FundOwnerDonationRow[]>([]);
  const [donationsCount, setDonationsCount] = useState(0);
  const [totalRaised, setTotalRaised] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [profileRes, fundsRes, donationsRes] = await Promise.allSettled([
          apiService.fundOwner.getProfile(),
          apiService.fundOwner.listFunds(1),
          apiService.fundOwner.listDonations(1),
        ]);
        if (cancelled) return;
        
        if (profileRes.status === "fulfilled") setProfile(profileRes.value);
        if (fundsRes.status === "fulfilled") {
          setFunds(fundsRes.value.results ?? []);
          setFundsCount(fundsRes.value.count ?? 0);
        }
        if (donationsRes.status === "fulfilled") {
          const items = donationsRes.value.results ?? [];
          setDonations(items);
          setDonationsCount(donationsRes.value.count ?? 0);
          const sum = items.reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
          setTotalRaised(sum);
        }
        
        const failed = [profileRes, fundsRes, donationsRes].find(
          (r) => r.status === "rejected"
        );
        if (failed && failed.status === "rejected") {
          setError(apiErrorMessage(failed.reason, "Some data failed to load"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  // Prepare Chart Data
  const chartData = useMemo(() => {
    const days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0];
    }).reverse();

    return days.map(date => ({
      name: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      amount: donations
        .filter(d => d.created_at.startsWith(date))
        .reduce((sum, curr) => sum + Number(curr.amount), 0)
    }));
  }, [donations]);

  const displayName = profile?.name || authUser?.name || "there";
  const activeFundsCount = funds.filter((f) => f.status === "active").length;
  const verified = !!profile?.verified;
  const canCreate = !sessionLoaded || isProfileComplete;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            Welcome back, <span className="font-semibold text-emerald-600">{displayName}</span>. Here is your impact.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!loading && (
            <div className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold",
              verified 
                ? "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20" 
                : "bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20"
            )}>
              {verified ? <ShieldCheck className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
              {verified ? "Verified Organization" : "Pending Verification"}
            </div>
          )}
          <Link to="/fund-owner/funds/new">
            <Button className="rounded-xl shadow-lg shadow-emerald-500/20 bg-emerald-500 hover:bg-emerald-600">
              <Plus className="mr-2 h-4 w-4" /> New Fund
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 dark:bg-red-900/10 dark:border-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Raised"
              value={formatCurrency(totalRaised)}
              subtext="Accumulated revenue"
              icon={<DollarSign className="h-5 w-5 text-blue-600" />}
              iconBg="bg-blue-50 dark:bg-blue-500/10"
            />
            <StatCard
              title="Active Funds"
              value={formatNumber(activeFundsCount)}
              subtext="Live campaigns"
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              iconBg="bg-emerald-50 dark:bg-emerald-500/10"
            />
            <StatCard
              title="Total Donations"
              value={formatNumber(donationsCount)}
              subtext="Received contributions"
              icon={<Heart className="h-5 w-5 text-pink-600" />}
              iconBg="bg-pink-50 dark:bg-pink-500/10"
            />
            <StatCard
              title="Total Created"
              value={formatNumber(fundsCount)}
              subtext="Campaigns history"
              icon={<Wallet className="h-5 w-5 text-purple-600" />}
              iconBg="bg-purple-50 dark:bg-purple-500/10"
            />
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Card */}
        <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden bg-white dark:bg-slate-900">
          <div className="p-6 border-b border-gray-50 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Revenue Trend</h3>
              <p className="text-xs text-slate-500">Daily donation volume (last 7 days)</p>
            </div>
            <div className="px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 rounded-lg text-xs font-bold">
              Live Data
            </div>
          </div>
          <div className="p-6 h-[320px]">
            {loading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 11, fill: '#94a3b8'}}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 11, fill: '#94a3b8'}}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorAmt)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Campaign Focus Card */}
        <Card className="border-none shadow-sm bg-white dark:bg-slate-900 p-6">
          <h3 className="text-lg font-bold mb-1">Fund Progress</h3>
          <p className="text-xs text-slate-500 mb-6">Top performing campaigns</p>
          
          <div className="space-y-8">
            {funds.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-10 text-center">
                 <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                    <Plus className="text-slate-300" />
                 </div>
                 <p className="text-sm text-slate-400">No active campaigns</p>
               </div>
            ) : (
              funds.slice(0, 4).map(f => (
                <div key={f.id} className="group">
                  <div className="flex justify-between items-end mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate pr-4">{fundTitle(f)}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">{f.status}</p>
                    </div>
                    <span className="text-sm font-mono font-bold text-emerald-600">
                      {Math.round(((f.raised_amount || 0) / (f.goal_amount || 1)) * 100)}%
                    </span>
                  </div>
                  <ProgressBar 
                    raised={f.raised_amount || 0} 
                    goal={f.goal_amount || 1} 
                    className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"
                  />
                </div>
              ))
            )}
          </div>

          <Link to="/fund-owner/funds" className="mt-8 block">
            <Button variant="outline" className="w-full rounded-xl text-xs border-slate-200">
              Manage All Funds
            </Button>
          </Link>
        </Card>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Funds Table */}
        <Card className="border-none shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-bold">Recent Funds</h2>
            <Link to="/fund-owner/funds" className="text-xs font-semibold text-emerald-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50">
                <TableRow>
                  <TableHead className="pl-6">Title</TableHead>
                  <TableHead>Goal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {funds.slice(0, 5).map((f) => (
                  <TableRow key={f.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <TableCell className="pl-6 font-medium max-w-[200px] truncate">{fundTitle(f)}</TableCell>
                    <TableCell className="font-semibold tabular-nums">{formatCurrency(f.goal_amount || 0)}</TableCell>
                    <TableCell><StatusBadge status={f.status ?? "draft"} /></TableCell>
                    <TableCell className="text-right pr-6">
                      <Link to={`/fund-owner/funds/${f.id}/edit`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Recent Donations Table */}
        <Card className="border-none shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-bold">Latest Donations</h2>
            <Link to="/fund-owner/donations" className="text-xs font-semibold text-emerald-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50">
                <TableRow>
                  <TableHead className="pl-6">Donor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.slice(0, 5).map((d) => (
                  <TableRow key={d.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <TableCell className="pl-6 font-medium">{d.donor_username || "Anonymous"}</TableCell>
                    <TableCell className="font-bold text-emerald-600">{formatCurrency(d.amount)}</TableCell>
                    <TableCell className="text-slate-500 text-xs">{formatDateShort(d.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}