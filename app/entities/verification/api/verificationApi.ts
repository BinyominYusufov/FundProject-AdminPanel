import { baseApi } from "~/shared/api/baseApi";
import type { Paginated } from "~/shared/api/types";
import type { Verification, VerificationStats } from "../model/types";

interface AdminApplicationRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  fund_name: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

function mapRow(row: AdminApplicationRow): Verification {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    fund_name: row.fund_name,
    status: row.status,
    created_at: row.created_at,
  };
}

export interface HelpApplicationsResult {
  items: Verification[];
  totalCount: number;
}

export const verificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVerifications: builder.query<
      HelpApplicationsResult,
      { page: number; search?: string }
    >({
      query: ({ page }) => ({
        url: "/admin/applications/",
        params: { page },
      }),
      transformResponse: (
        raw: Paginated<AdminApplicationRow>,
        _meta,
        arg
      ): HelpApplicationsResult => {
        const q = arg.search?.trim().toLowerCase();
        const rows = q
          ? raw.results.filter(
              (r) =>
                r.name.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.fund_name.toLowerCase().includes(q)
            )
          : raw.results;
        return {
          items: rows.map(mapRow),
          totalCount: q ? rows.length : raw.count,
        };
      },
      providesTags: ["Verifications"],
    }),

    getVerificationStats: builder.query<VerificationStats, void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: "/admin/applications/",
          params: { page: 1 },
        });
        if (result.error) return { error: result.error };
        const raw = result.data as Paginated<AdminApplicationRow>;
        let pending = 0;
        let approved = 0;
        let rejected = 0;
        for (const row of raw.results) {
          if (row.status === "pending") pending++;
          else if (row.status === "approved") approved++;
          else rejected++;
        }
        return {
          data: {
            pending,
            approved,
            rejected,
            highPriority: pending,
          },
        };
      },
      providesTags: ["Verifications"],
    }),

    approveVerification: builder.mutation<Verification, string>({
      query: (id) => ({
        url: `/admin/applications/${id}/approve/`,
        method: "patch",
        data: {},
      }),
      transformResponse: (raw: AdminApplicationRow) => mapRow(raw),
      invalidatesTags: ["Verifications"],
    }),

    rejectVerification: builder.mutation<Verification, string>({
      query: (id) => ({
        url: `/admin/applications/${id}/reject/`,
        method: "patch",
        data: {},
      }),
      transformResponse: (raw: AdminApplicationRow) => mapRow(raw),
      invalidatesTags: ["Verifications"],
    }),

    submitPublicApplication: builder.mutation<
      Verification,
      { name: string; email: string; phone: string; fund_name: string }
    >({
      query: (data) => ({
        url: "/api/applications/submit/",
        method: "post",
        data,
      }),
      transformResponse: (raw: AdminApplicationRow) => mapRow(raw),
      invalidatesTags: ["Verifications"],
    }),
  }),
});

export const {
  useGetVerificationsQuery,
  useGetVerificationStatsQuery,
  useApproveVerificationMutation,
  useRejectVerificationMutation,
  useSubmitPublicApplicationMutation,
} = verificationApi;
