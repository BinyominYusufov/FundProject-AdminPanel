import { baseApi } from "~/shared/api/baseApi";
import type { Paginated } from "~/shared/api/types";
import type { FundApplication } from "../model/types";

interface AdminFundApplicationRow {
  id: number;
  name: string;
  email: string;
  phone?: string;
  fund_name: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

function mapFundApplication(raw: AdminFundApplicationRow): FundApplication {
  return {
    id: String(raw.id),
    applicantName: raw.name,
    fundName: raw.fund_name,
    email: raw.email,
    phoneNumber: raw.phone ?? "—",
    submissionDate: raw.created_at,
    status: raw.status,
    message: raw.fund_name,
    emailSent: true,
  };
}

export const fundApplicationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFundApplications: builder.query<
      FundApplication[],
      { status?: string; page?: number } | void
    >({
      query: (arg) => ({
        url: "/admin/applications/",
        params: { page: (arg && typeof arg === "object" && "page" in arg ? arg.page : 1) ?? 1 },
      }),
      transformResponse: (
        raw: Paginated<AdminFundApplicationRow> | AdminFundApplicationRow[],
        _meta,
        arg
      ) => {
        const rows = Array.isArray(raw) ? raw : raw.results;
        const status =
          arg && typeof arg === "object" && "status" in arg ? arg.status : undefined;
        const filtered =
          status && status !== "all" ? rows.filter((r) => r.status === status) : rows;
        return filtered.map(mapFundApplication);
      },
      providesTags: ["FundApplications"],
    }),

    getFundApplicationById: builder.query<FundApplication, string>({
      query: (id) => ({ url: `/admin/applications/${id}/` }),
      transformResponse: (raw: AdminFundApplicationRow) => mapFundApplication(raw),
      providesTags: (_r, _e, id) => [{ type: "FundApplications", id }],
    }),

    approveFundApplication: builder.mutation<void, string>({
      query: (id) => ({
        url: `/admin/applications/${id}/approve/`,
        method: "patch",
        data: {},
      }),
      invalidatesTags: ["FundApplications", "Analytics"],
    }),

    rejectFundApplication: builder.mutation<void, string>({
      query: (id) => ({
        url: `/admin/applications/${id}/reject/`,
        method: "patch",
        data: {},
      }),
      invalidatesTags: ["FundApplications", "Analytics"],
    }),
  }),
});

export const {
  useGetFundApplicationsQuery,
  useGetFundApplicationByIdQuery,
  useApproveFundApplicationMutation,
  useRejectFundApplicationMutation,
} = fundApplicationApi;
