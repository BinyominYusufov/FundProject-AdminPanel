import { baseApi } from "~/shared/api/baseApi";
import type { Paginated } from "~/shared/api/types";
import type { User, UserStats } from "../model/types";

interface AdminUserRow {
  id: number;
  name: string;
  username: string;
  email: string | null;
  created_at: string;
  campaigns_count?: number;
  donations_count?: number;
  total_donated?: number;
  is_verified: boolean;
  is_blocked: boolean;
}

export interface MeUser {
  id: number;
  username: string;
  email: string | null;
  name: string;
  role: "admin" | "fund_owner";
  organization: { id: number; name: string; verified: boolean; created_at: string } | null;
  is_active: boolean;
  is_verified: boolean;
  is_blocked: boolean;
  created_at: string;
}

function mapUser(u: AdminUserRow): User {
  return {
    id: String(u.id),
    name: u.name,
    email: u.email ?? "",
    role: "donor",
    verificationStatus: u.is_verified ? "verified" : "unverified",
    blocked: u.is_blocked,
    totalDonated: u.total_donated ?? 0,
    campaignCount: u.campaigns_count ?? 0,
    donationCount: u.donations_count ?? 0,
    joinedAt: u.created_at,
    avatar: null,
  };
}

function matchesStatusFilter(u: AdminUserRow, status: string): boolean {
  if (status === "all") return true;
  if (status === "verified") return u.is_verified && !u.is_blocked;
  if (status === "unverified") return !u.is_verified && !u.is_blocked;
  if (status === "blocked") return u.is_blocked;
  return true;
}

export interface UsersListResponse {
  users: User[];
  totalCount: number;
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<
      UsersListResponse,
      { page: number; status?: string; limit?: number }
    >({
      query: ({ page, limit = 50 }) => ({
        url: "/admin/users/",
        params: { page, limit },
      }),
      transformResponse: (
        raw: Paginated<AdminUserRow>,
        _meta,
        arg
      ): UsersListResponse => {
        const status = arg.status ?? "all";
        const filtered = raw.results.filter((u) => matchesStatusFilter(u, status));
        return {
          users: filtered.map(mapUser),
          totalCount: status === "all" ? raw.count : filtered.length,
        };
      },
      providesTags: ["Users"],
    }),

    getCurrentUser: builder.query<MeUser, void>({
      query: () => ({ url: "/api/users/me/" }),
      providesTags: ["Users"],
    }),

    updateCurrentUser: builder.mutation<
      MeUser,
      { username: string; email?: string | null }
    >({
      query: (data) => ({
        url: "/api/users/me/",
        method: "patch",
        data,
      }),
      invalidatesTags: ["Users"],
    }),

    changePassword: builder.mutation<
      { message: string },
      { old_password: string; new_password: string; confirm_password: string }
    >({
      query: (data) => ({
        url: "/api/auth/change-password/",
        method: "post",
        data,
      }),
    }),

    getUserStats: builder.query<UserStats, void>({
      async queryFn(_arg, api, extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: "/admin/users/",
          params: { page: 1, limit: 500 },
        });
        if (result.error) return { error: result.error };
        const raw = result.data as Paginated<AdminUserRow>;
        let verified = 0;
        let pending = 0;
        let blocked = 0;
        for (const u of raw.results) {
          if (u.is_blocked) blocked++;
          else if (u.is_verified) verified++;
          else pending++;
        }
        return {
          data: {
            totalUsers: raw.count,
            verified,
            pending,
            blocked,
          },
        };
      },
      providesTags: ["Users"],
    }),

    verifyUser: builder.mutation<User, string>({
      query: (id) => ({
        url: `/admin/users/${id}/verify/`,
        method: "patch",
        data: {},
      }),
      transformResponse: (raw: AdminUserRow) => mapUser(raw),
      invalidatesTags: ["Users"],
    }),

    blockUser: builder.mutation<User, string>({
      query: (id) => ({
        url: `/admin/users/${id}/block/`,
        method: "patch",
        data: {},
      }),
      transformResponse: (raw: AdminUserRow) => mapUser(raw),
      invalidatesTags: ["Users"],
    }),

    unblockUser: builder.mutation<User, string>({
      query: (id) => ({
        url: `/admin/users/${id}/unblock/`,
        method: "patch",
        data: {},
      }),
      transformResponse: (raw: AdminUserRow) => mapUser(raw),
      invalidatesTags: ["Users"],
    }),

    getUserDonations: builder.query<
      Paginated<{
        id: number;
        amount: number;
        campaign_name: string;
        status: string;
        created_at: string;
      }>,
      string
    >({
      query: (userId) => ({
        url: `/admin/users/${userId}/donations/`,
      }),
      providesTags: (_r, _e, id) => [{ type: "Users", id: `donations-${id}` }],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserStatsQuery,
  useVerifyUserMutation,
  useBlockUserMutation,
  useUnblockUserMutation,
  useGetUserDonationsQuery,
  useGetCurrentUserQuery,
  useUpdateCurrentUserMutation,
  useChangePasswordMutation,
} = userApi;
