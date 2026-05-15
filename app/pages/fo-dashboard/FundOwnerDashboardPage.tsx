import { useEffect, useState } from "react";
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
} from "lucide-react";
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
    <Card className="group transition-all duration-200 hover:shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_2px_12px_rgba(0,0,0,0.3)]">
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", iconBg)}>
            {icon}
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
    <Card>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <Skeleton className="h-12 w-12 rounded-2xl" />
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    </Card>
  );
}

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

export default function FundOwnerDashboardPage() {
  const authUser = useAppSelector((s) => s.auth.user);
  const { isProfileComplete, loaded: sessionLoaded } = useAppSelector(
    (s) => s.fundOwnerSession
  );
  const canCreate = !sessionLoaded || isProfileComplete;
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
    return () => {
      cancelled = true;
    };
  }, []);

  const displayName = profile?.name || authUser?.name || "there";
  const activeFundsCount = funds.filter((f) => f.status === "active").length;
  const verified = !!profile?.verified;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
            Welcome back, {displayName} 👋
          </h1>
          <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
            Here&apos;s what&apos;s happening with your funds today
          </p>
        </div>
        {!loading && (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold",
              verified
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
            )}
          >
            {verified ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Organization
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" /> Pending Verification
              </>
            )}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="My Funds"
            value={formatNumber(fundsCount)}
            subtext="Total funds created"
            icon={<Wallet className="h-5 w-5 text-emerald-600" strokeWidth={2} />}
            iconBg="bg-emerald-50 dark:bg-emerald-500/10"
          />
          <StatCard
            title="Active Funds"
            value={formatNumber(activeFundsCount)}
            subtext="Currently running"
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" strokeWidth={2} />}
            iconBg="bg-emerald-50 dark:bg-emerald-500/10"
          />
          <StatCard
            title="Total Raised"
            value={formatCurrency(totalRaised)}
            subtext="Across all funds"
            icon={<DollarSign className="h-5 w-5 text-blue-600" strokeWidth={2} />}
            iconBg="bg-blue-50 dark:bg-blue-500/10"
          />
          <StatCard
            title="Donations"
            value={formatNumber(donationsCount)}
            subtext="Total received"
            icon={<Heart className="h-5 w-5 text-pink-600" strokeWidth={2} />}
            iconBg="bg-pink-50 dark:bg-pink-500/10"
          />
        </div>
      )}

      <Card>
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white">My Funds Overview</h2>
          <Link to="/fund-owner/funds" className="text-[12px] font-medium text-emerald-600 hover:text-emerald-700">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="px-5 pb-5 space-y-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : funds.length === 0 ? (
          <div className="px-5 pb-6 pt-0 text-center">
            <p className="text-sm text-gray-500 dark:text-slate-400">No funds yet.</p>
            {canCreate ? (
              <Link to="/fund-owner/funds/new" className="mt-3 inline-block">
                <Button>
                  <Plus className="h-4 w-4" />
                  Create your first fund
                </Button>
              </Link>
            ) : (
              <Link to="/fund-owner/profile" className="mt-3 inline-block">
                <Button variant="outline">
                  Complete your profile first
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Goal</TableHead>
                <TableHead>Raised</TableHead>
                <TableHead className="w-[180px]">Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {funds.slice(0, 5).map((f) => {
                const goal = f.goal_amount ?? 0;
                const raised = f.raised_amount ?? 0;
                return (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{fundTitle(f)}</TableCell>
                    <TableCell>
                      {f.category ? (
                        <StatusBadge status={f.category} />
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="font-semibold tabular-nums">
                      {goal > 0 ? formatCurrency(goal) : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums text-gray-700 dark:text-slate-300">
                      {raised > 0 ? formatCurrency(raised) : "—"}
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
                    <TableCell className="text-right">
                      <Link
                        to={`/fund-owner/funds/${f.id}/edit`}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-emerald-500 px-3 text-xs font-medium text-white hover:bg-emerald-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white">Recent Donations</h2>
          <Link to="/fund-owner/donations" className="text-[12px] font-medium text-emerald-600 hover:text-emerald-700">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="px-5 pb-5 space-y-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : donations.length === 0 ? (
          <div className="px-5 pb-6 pt-0 text-center">
            <p className="text-sm text-gray-500 dark:text-slate-400">No donations received yet</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Donor</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donations.slice(0, 5).map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.donor_username}</TableCell>
                  <TableCell>{d.campaign_name}</TableCell>
                  <TableCell className="font-semibold tabular-nums text-emerald-600">
                    {formatCurrency(d.amount)}
                  </TableCell>
                  <TableCell className="text-gray-500">{formatDateShort(d.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
