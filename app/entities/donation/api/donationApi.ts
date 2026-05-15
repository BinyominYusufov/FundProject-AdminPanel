import { baseApi } from "~/shared/api/baseApi";
import type { Paginated } from "~/shared/api/types";
import type {
  Donation,
  DonationActivity,
  DonationChartPoint,
  DonationStats,
  KpiData,
} from "../model/types";

interface AdminDonationRow {
  id: number;
  amount: number;
  donor_username: string;
  campaign_name: string;
  organization_name?: string;
  created_at: string;
}

function mapDonation(d: AdminDonationRow): Donation {
  return {
    id: String(d.id),
    transactionId: `TXN-${d.id}`,
    donorName: d.donor_username,
    campaignName: d.campaign_name,
    amount: d.amount,
    date: d.created_at,
    status: "completed",
    method: "Bank Transfer",
  };
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = x.getDay();
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

function startOfMonth(d: Date) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

export interface DonationsQueryResult {
  donations: Donation[];
  totalCount: number;
}

export const donationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDonations: builder.query<
      DonationsQueryResult,
      { page: number; search?: string }
    >({
      query: ({ page }) => ({
        url: "/admin/donations/",
        params: { page },
      }),
      transformResponse: (
        raw: Paginated<AdminDonationRow>,
        _meta,
        arg
      ): DonationsQueryResult => {
        const q = arg.search?.trim().toLowerCase();
        const rows = q
          ? raw.results.filter(
              (r) =>
                r.donor_username.toLowerCase().includes(q) ||
                r.campaign_name.toLowerCase().includes(q) ||
                String(r.id).includes(q)
            )
          : raw.results;
        return {
          donations: rows.map(mapDonation),
          totalCount: q ? rows.length : raw.count,
        };
      },
      providesTags: ["Donations"],
    }),

    createDonation: builder.mutation<
      { id: number; campaign: number; amount: number },
      { campaign: number; amount: number }
    >({
      query: (data) => ({
        url: "/api/donations/create/",
        method: "post",
        data,
      }),
      invalidatesTags: ["Donations"],
    }),

    getDonationStats: builder.query<DonationStats, void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: "/admin/donations/",
          params: { page: 1, limit: 500 },
        });
        if (result.error) return { error: result.error };
        const raw = result.data as Paginated<AdminDonationRow>;
        const now = new Date();
        const sod = startOfDay(now);
        const sow = startOfWeek(now);
        const som = startOfMonth(now);

        let todayA = 0;
        let todayC = 0;
        let weekA = 0;
        let weekC = 0;
        let monthA = 0;
        let monthC = 0;

        for (const row of raw.results) {
          const t = new Date(row.created_at).getTime();
          const amt = row.amount;
          if (t >= sod) {
            todayA += amt;
            todayC++;
          }
          if (t >= sow) {
            weekA += amt;
            weekC++;
          }
          if (t >= som) {
            monthA += amt;
            monthC++;
          }
        }

        return {
          data: {
            today: { amount: todayA, count: todayC, change: 0 },
            week: { amount: weekA, count: weekC, change: 0 },
            month: { amount: monthA, count: monthC, change: 0 },
          },
        };
      },
      providesTags: ["Donations"],
    }),

    getRecentActivity: builder.query<DonationActivity[], void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: "/admin/donations/",
          params: { page: 1, limit: 15 },
        });
        if (result.error) return { error: result.error };
        const raw = result.data as Paginated<AdminDonationRow>;
        const activities: DonationActivity[] = raw.results.map((row) => ({
          id: String(row.id),
          type: "donation" as const,
          userName: row.donor_username,
          campaignName: row.campaign_name,
          amount: row.amount,
          timestamp: row.created_at,
        }));
        return { data: activities };
      },
      providesTags: ["Donations"],
    }),

    getDonationChart: builder.query<DonationChartPoint[], { period: "6M" | "1Y" }>({
      async queryFn({ period }, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: "/admin/donations/",
          params: { page: 1, limit: 500 },
        });
        if (result.error) return { error: result.error };
        const raw = result.data as Paginated<AdminDonationRow>;
        const monthsBack = period === "6M" ? 6 : 12;
        const buckets = new Map<string, number>();

        const now = new Date();
        for (let i = monthsBack - 1; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
          buckets.set(key, 0);
        }

        for (const row of raw.results) {
          const d = new Date(row.created_at);
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
          if (buckets.has(key)) {
            buckets.set(key, (buckets.get(key) ?? 0) + row.amount);
          }
        }

        const data: DonationChartPoint[] = [...buckets.entries()].map(([key, amount]) => {
          const [y, m] = key.split("-");
          const label = new Date(Number(y), Number(m) - 1, 1).toLocaleString("en-US", {
            month: "short",
          });
          return { month: label, amount };
        });

        return { data };
      },
      providesTags: ["Analytics"],
    }),

    getKpiData: builder.query<KpiData, void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const [donRes, campRes, userRes, fundRes] = await Promise.all([
          fetchWithBQ({ url: "/admin/donations/", params: { page: 1, limit: 1 } }),
          fetchWithBQ({ url: "/admin/campaigns/", params: { page: 1, limit: 1 } }),
          fetchWithBQ({ url: "/admin/users/", params: { page: 1, limit: 1 } }),
          fetchWithBQ({ url: "/api/fund-applications/" }),
        ]);

        const donations =
          donRes.data && typeof donRes.data === "object" && "count" in (donRes.data as object)
            ? (donRes.data as Paginated<unknown>).count
            : 0;
        const campaigns =
          campRes.data && typeof campRes.data === "object" && "count" in (campRes.data as object)
            ? (campRes.data as Paginated<unknown>).count
            : 0;
        const users =
          userRes.data && typeof userRes.data === "object" && "count" in (userRes.data as object)
            ? (userRes.data as Paginated<unknown>).count
            : 0;

        let pendingFund = 0;
        if (Array.isArray(fundRes.data)) {
          pendingFund = (fundRes.data as { status: string }[]).filter(
            (x) => x.status === "pending"
          ).length;
        }

        return {
          data: {
            totalDonations: donations,
            totalDonationsChange: 0,
            activeCampaigns: campaigns,
            activeCampaignsNew: 0,
            totalUsers: users,
            totalUsersChange: 0,
            pendingVerifications: pendingFund,
            pendingVerificationsChange: 0,
          },
        };
      },
      providesTags: ["Analytics"],
    }),

    getReportAnalytics: builder.query<
      {
        totalRevenue: number;
        activeCampaigns: number;
        totalDonors: number;
        avgDonation: number;
        donationTrends: { name: string; revenue: number }[];
        campaignPerformance: { name: string; donations: number }[];
        donationTypes: { name: string; value: number; color?: string }[];
        topCampaigns: { name: string; raised: number }[];
      },
      void
    >({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const [donRes, campRes, userRes] = await Promise.all([
          fetchWithBQ({ url: "/admin/donations/", params: { page: 1, limit: 200 } }),
          fetchWithBQ({ url: "/admin/campaigns/", params: { page: 1, limit: 200 } }),
          fetchWithBQ({ url: "/admin/users/", params: { page: 1, limit: 200 } }),
        ]);

        if (donRes.error) return { error: donRes.error };

        const donPag = donRes.data as Paginated<AdminDonationRow>;
        const campPag = campRes.data as Paginated<{ id: number; name: string }>;
        const userPag = userRes.data as Paginated<{ total_donated?: number }>;

        let totalRevenue = 0;
        const byMonth = new Map<string, number>();
        const byCampaign = new Map<string, number>();

        for (const d of donPag.results) {
          totalRevenue += d.amount;
          const dt = new Date(d.created_at);
          const mk = `${dt.getFullYear()}-${dt.getMonth()}`;
          byMonth.set(mk, (byMonth.get(mk) ?? 0) + d.amount);
          byCampaign.set(
            d.campaign_name,
            (byCampaign.get(d.campaign_name) ?? 0) + d.amount
          );
        }

        const donationTrends = [...byMonth.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .slice(-8)
          .map(([key, revenue]) => {
            const [y, m] = key.split("-");
            const name = new Date(Number(y), Number(m), 1).toLocaleString("en-US", {
              month: "short",
            });
            return { name, revenue };
          });

        const campaignPerformance = [...byCampaign.entries()]
          .map(([name, donations]) => ({ name, donations }))
          .sort((a, b) => b.donations - a.donations)
          .slice(0, 6);

        const topCampaigns = [...byCampaign.entries()]
          .map(([name, raised]) => ({ name, raised }))
          .sort((a, b) => b.raised - a.raised)
          .slice(0, 5);

        const donationTypes = [
          { name: "Completed", value: donPag.results.length, color: "#22c55e" },
          {
            name: "Total recorded",
            value: Math.min(100, donPag.count),
            color: "#64748b",
          },
        ];

        const avgDonation =
          donPag.results.length > 0 ? totalRevenue / donPag.results.length : 0;

        return {
          data: {
            totalRevenue,
            activeCampaigns: campPag.count,
            totalDonors: userPag.count,
            avgDonation,
            donationTrends:
              donationTrends.length > 0
                ? donationTrends
                : [{ name: "—", revenue: 0 }],
            campaignPerformance:
              campaignPerformance.length > 0
                ? campaignPerformance
                : [{ name: "—", donations: 0 }],
            donationTypes,
            topCampaigns:
              topCampaigns.length > 0 ? topCampaigns : [{ name: "—", raised: 0 }],
          },
        };
      },
      providesTags: ["Reports"],
    }),
  }),
});

export const {
  useGetDonationsQuery,
  useGetDonationStatsQuery,
  useGetRecentActivityQuery,
  useGetDonationChartQuery,
  useGetKpiDataQuery,
  useGetReportAnalyticsQuery,
  useCreateDonationMutation,
} = donationApi;
