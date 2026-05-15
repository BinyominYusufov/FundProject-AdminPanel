import { baseApi } from "~/shared/api/baseApi";
import type { Paginated } from "~/shared/api/types";
import type {
  Campaign,
  CampaignDonor,
  CampaignUpdate,
  CategoryData,
} from "../model/types";

interface AdminCampaignRow {
  id: number;
  name: string;
  organization: number;
  organization_name: string;
  created_at: string;
}

interface ApiCampaignDetail {
  id: number;
  name: string;
  organization: number;
  organization_name?: string;
  created_at: string;
}

interface ApiDonationRow {
  id: number;
  amount: number;
  donor_username: string;
  donor_email?: string;
  created_at: string;
}

const CATEGORY_COLORS = [
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
];

function mapAdminCampaign(c: AdminCampaignRow): Campaign {
  return {
    id: String(c.id),
    name: c.name,
    category: c.organization_name || "General",
    status: "active",
    goal: 1,
    raised: 0,
    donorCount: 0,
    createdAt: c.created_at,
    createdBy: c.organization_name || "",
  };
}

function mapDetailCampaign(
  base: ApiCampaignDetail,
  donors: CampaignDonor[]
): Campaign {
  const raised = donors.reduce((s, d) => s + d.amount, 0);
  return {
    id: String(base.id),
    name: base.name,
    category: base.organization_name || "General",
    status: "active",
    goal: Math.max(raised, 1),
    raised,
    donorCount: donors.length,
    createdAt: base.created_at,
    createdBy: base.organization_name || "",
  };
}

export interface CampaignDetailPayload {
  campaign: Campaign;
  donors: CampaignDonor[];
  updates: CampaignUpdate[];
}

export const campaignApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCampaigns: builder.query<Campaign[], void>({
      query: () => ({
        url: "/admin/campaigns/",
        params: { page: 1 },
      }),
      transformResponse: (raw: Paginated<AdminCampaignRow>) =>
        raw.results.map(mapAdminCampaign),
      providesTags: ["Campaigns"],
    }),

    getCampaignById: builder.query<CampaignDetailPayload, string>({
      async queryFn(id, _api, _extraOptions, fetchWithBQ) {
        const cRes = await fetchWithBQ({ url: `/api/campaigns/${id}/` });
        if (cRes.error) return { error: cRes.error };
        const base = cRes.data as ApiCampaignDetail;

        const dRes = await fetchWithBQ({
          url: `/api/donations/campaign/${id}/`,
          params: { page: 1 },
        });
        const donationsPage =
          dRes.data && typeof dRes.data === "object" && "results" in (dRes.data as object)
            ? (dRes.data as Paginated<ApiDonationRow>).results
            : [];

        const donors: CampaignDonor[] = donationsPage.map((d) => ({
          id: String(d.id),
          name: d.donor_username,
          initials: d.donor_username.slice(0, 2).toUpperCase(),
          amount: d.amount,
          timestamp: d.created_at,
        }));

        const campaign = mapDetailCampaign(base, donors);

        return {
          data: {
            campaign,
            donors,
            updates: [] as CampaignUpdate[],
          },
        };
      },
      providesTags: (_r, _e, id) => [{ type: "Campaigns", id }],
    }),

    getCategoryDistribution: builder.query<CategoryData[], void>({
      query: () => ({
        url: "/admin/campaigns/",
        params: { page: 1, limit: 200 },
      }),
      transformResponse: (raw: Paginated<AdminCampaignRow>) => {
        const counts = new Map<string, number>();
        for (const c of raw.results) {
          const key = c.organization_name || "Other";
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        const total = raw.results.length || 1;
        let i = 0;
        return [...counts.entries()].map(([name, n]) => ({
          name,
          value: Math.round((n / total) * 100),
          color: CATEGORY_COLORS[i++ % CATEGORY_COLORS.length]!,
        }));
      },
      providesTags: ["Campaigns"],
    }),

    updateCampaignStatus: builder.mutation<
      Campaign,
      { id: string; status: Campaign["status"] }
    >({
      query: ({ id, status }) => ({
        url: `/admin/campaigns/${id}/`,
        method: "patch",
        data: { status },
      }),
      transformResponse: (_raw: unknown, _m, arg) =>
        ({
          id: arg.id,
          name: "",
          category: "",
          status: arg.status,
          goal: 0,
          raised: 0,
          donorCount: 0,
          createdAt: new Date().toISOString(),
          createdBy: "",
        }) as Campaign,
      invalidatesTags: (_r, _e, { id }) => ["Campaigns", { type: "Campaigns", id }],
    }),

    deleteCampaign: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/admin/campaigns/${id}/`,
        method: "delete",
      }),
      transformResponse: (_raw: unknown, _m, id) => ({ id }),
      invalidatesTags: (_r, _e, id) => ["Campaigns", { type: "Campaigns", id }],
    }),
  }),
});

export const {
  useGetCampaignsQuery,
  useGetCampaignByIdQuery,
  useGetCategoryDistributionQuery,
  useUpdateCampaignStatusMutation,
  useDeleteCampaignMutation,
} = campaignApi;
