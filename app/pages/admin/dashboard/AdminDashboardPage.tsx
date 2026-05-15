import { useEffect, useState } from "react";
import { Users, DollarSign, Heart, Inbox, Loader2 } from "lucide-react";
import apiService, { apiErrorMessage } from "~/shared/api/services";
import { cn } from "~/shared/lib/cn";

interface SummaryCardProps {
  label: string;
  value: number | null;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  loading?: boolean;
}

function SummaryCard({ label, value, icon: Icon, color, loading }: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200/60 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-slate-700/60 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-wide text-gray-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-[26px] font-bold tabular-nums text-gray-900 dark:text-white">
            {loading ? <Loader2 className="h-6 w-6 animate-spin text-gray-400" /> : (value ?? 0).toLocaleString()}
          </p>
        </div>
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", color)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<number | null>(null);
  const [donations, setDonations] = useState<number | null>(null);
  const [campaigns, setCampaigns] = useState<number | null>(null);
  const [pendingApps, setPendingApps] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [usersRes, donationsRes, campaignsRes, appsRes] = await Promise.allSettled([
          apiService.admin.listUsers(1, 1),
          apiService.admin.listDonations(1),
          apiService.admin.listCampaigns(1),
          apiService.admin.listApplications(1, "pending"),
        ]);
        if (cancelled) return;
        if (usersRes.status === "fulfilled") setUsers(usersRes.value.count ?? 0);
        if (donationsRes.status === "fulfilled") setDonations(donationsRes.value.count ?? 0);
        if (campaignsRes.status === "fulfilled") setCampaigns(campaignsRes.value.count ?? 0);
        if (appsRes.status === "fulfilled") {
          const all = appsRes.value;
          const allPending =
            all.results.length > 0 &&
            all.results.every((a) => a.status === "pending");
          if (allPending) {
            setPendingApps(all.count ?? all.results.length);
          } else {
            setPendingApps(all.results.filter((a) => a.status === "pending").length);
          }
        }
        const failed = [usersRes, donationsRes, campaignsRes, appsRes].find((r) => r.status === "rejected");
        if (failed && failed.status === "rejected") {
          setError(apiErrorMessage(failed.reason, "Some stats failed to load"));
        }
      } catch (err) {
        if (!cancelled) setError(apiErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-0.5 text-[13px] text-gray-500 dark:text-slate-400">
          Overview of platform activity
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Users"
          value={users}
          loading={loading}
          icon={Users}
          color="bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
        />
        <SummaryCard
          label="Total Donations"
          value={donations}
          loading={loading}
          icon={DollarSign}
          color="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
        />
        <SummaryCard
          label="Total Campaigns"
          value={campaigns}
          loading={loading}
          icon={Heart}
          color="bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400"
        />
        <SummaryCard
          label="Pending Applications"
          value={pendingApps}
          loading={loading}
          icon={Inbox}
          color="bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
        />
      </div>
    </div>
  );
}
