import { baseApi } from "~/shared/api/baseApi";
import type { Paginated } from "~/shared/api/types";
import type {
  FundOwnerCampaign,
  FundOwnerDonationRow,
  OrganizationPublic,
} from "../model/types";

export const fundOwnerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFundOwnerProfile: builder.query<OrganizationPublic, void>({
      query: () => ({ url: "/api/fund-owner/profile/" }),
      providesTags: [{ type: "Users", id: "fund-owner-profile" }],
    }),

    updateFundOwnerProfile: builder.mutation<
      OrganizationPublic,
      { name: string }
    >({
      query: (data) => ({
        url: "/api/fund-owner/profile/",
        method: "patch",
        data,
      }),
      invalidatesTags: [{ type: "Users", id: "fund-owner-profile" }],
    }),

    getMyFunds: builder.query<
      { items: FundOwnerCampaign[]; totalCount: number },
      { page?: number } | void
    >({
      query: (arg) => ({
        url: "/api/fund-owner/my-funds/",
        params: { page: (arg && arg.page) || 1 },
      }),
      transformResponse: (raw: Paginated<FundOwnerCampaign>) => ({
        items: raw.results,
        totalCount: raw.count,
      }),
      providesTags: ["Campaigns"],
    }),

    createMyFund: builder.mutation<FundOwnerCampaign, { name: string }>({
      query: (data) => ({
        url: "/api/fund-owner/my-funds/",
        method: "post",
        data,
      }),
      invalidatesTags: ["Campaigns"],
    }),

    getFundOwnerDonations: builder.query<
      { items: FundOwnerDonationRow[]; totalCount: number },
      { page?: number } | void
    >({
      query: (arg) => ({
        url: "/api/fund-owner/donations/",
        params: { page: (arg && arg.page) || 1 },
      }),
      transformResponse: (raw: Paginated<FundOwnerDonationRow>) => ({
        items: raw.results,
        totalCount: raw.count,
      }),
      providesTags: ["Donations"],
    }),

    getPublicFundOwners: builder.query<
      { items: OrganizationPublic[]; totalCount: number },
      { page?: number } | void
    >({
      query: (arg) => ({
        url: "/api/fund-owner/",
        params: { page: (arg && arg.page) || 1 },
      }),
      transformResponse: (raw: Paginated<OrganizationPublic>) => ({
        items: raw.results,
        totalCount: raw.count,
      }),
    }),

    getPublicFundOwnerById: builder.query<OrganizationPublic, string>({
      query: (id) => ({ url: `/api/fund-owner/${id}/` }),
    }),
  }),
});

export const {
  useGetFundOwnerProfileQuery,
  useUpdateFundOwnerProfileMutation,
  useGetMyFundsQuery,
  useCreateMyFundMutation,
  useGetFundOwnerDonationsQuery,
  useGetPublicFundOwnersQuery,
  useGetPublicFundOwnerByIdQuery,
} = fundOwnerApi;
