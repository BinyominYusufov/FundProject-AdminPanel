import api from "./axiosInstance";
import type { AxiosError } from "axios";

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function apiErrorMessage(err: unknown, fallback = "Request failed"): string {
  if (typeof err === "object" && err !== null) {
    const ax = err as AxiosError<unknown>;
    const data = ax.response?.data;
    if (typeof data === "string") return data;
    if (data && typeof data === "object") {
      const d = data as Record<string, unknown>;
      if (typeof d.detail === "string") return d.detail;
      if (typeof d.message === "string") return d.message;
      if (typeof d.error === "string") return d.error;
      if (Array.isArray((d as { non_field_errors?: string[] }).non_field_errors)) {
        const arr = (d as { non_field_errors?: string[] }).non_field_errors!;
        if (arr.length) return arr.join(", ");
      }
      for (const v of Object.values(d)) {
        if (Array.isArray(v) && v.length && typeof v[0] === "string") return v[0] as string;
        if (typeof v === "string") return v;
      }
    }
    if (typeof (ax as { message?: string }).message === "string") {
      return (ax as { message?: string }).message!;
    }
  }
  return fallback;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string | null;
  name: string;
  role: "admin" | "fund_owner" | "donor" | string;
}

export interface LoginResponse {
  user: AuthUser;
  tokens: { access: string; refresh: string };
}

async function login(username: string, password: string) {
  const { data } = await api.post<LoginResponse>("/api/auth/login/", {
    username,
    password,
  });
  return data;
}

async function logout(refresh: string) {
  try {
    await api.post("/api/auth/logout/", { refresh });
  } catch {
    /* swallow — we still want to clear local state */
  }
}

async function refreshToken(refresh: string) {
  const { data } = await api.post<{ access: string }>(
    "/api/auth/token/refresh/",
    { refresh }
  );
  return data;
}

/* ----------------- Admin ----------------- */

export interface AdminUserRow {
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

export interface AdminApplicationRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  fund_name: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface AdminCampaignRow {
  id: number;
  name: string;
  organization?: number;
  organization_name: string;
  created_at: string;
}

export interface AdminDonationRow {
  id: number;
  amount: number;
  user?: number;
  donor_username: string;
  donor_email: string;
  campaign?: number;
  campaign_name: string;
  organization_name: string;
  created_at: string;
}

export interface AdminUserDonationRow {
  id: number;
  amount: number;
  campaign_name: string;
  status: "pending" | "completed" | "failed";
  created_at: string;
}

const admin = {
  async listUsers(page: number, limit = 20) {
    const { data } = await api.get<Paginated<AdminUserRow>>("/admin/users/", {
      params: { page, limit },
    });
    return data;
  },
  async blockUser(id: number | string) {
    const { data } = await api.patch<AdminUserRow>(`/admin/users/${id}/block/`, {});
    return data;
  },
  async unblockUser(id: number | string) {
    const { data } = await api.patch<AdminUserRow>(`/admin/users/${id}/unblock/`, {});
    return data;
  },
  async verifyUser(id: number | string) {
    const { data } = await api.patch<AdminUserRow>(`/admin/users/${id}/verify/`, {});
    return data;
  },
  async getUserDonations(id: number | string) {
    const { data } = await api.get<
      Paginated<AdminUserDonationRow> | AdminUserDonationRow[]
    >(`/admin/users/${id}/donations/`);
    if (Array.isArray(data)) {
      return { count: data.length, next: null, previous: null, results: data } as Paginated<AdminUserDonationRow>;
    }
    return data;
  },
  async listApplications(page: number, status?: string) {
    const { data } = await api.get<Paginated<AdminApplicationRow>>(
      "/admin/applications/",
      { params: { page, ...(status ? { status } : {}) } }
    );
    return data;
  },
  async approveApplication(id: number | string) {
    const { data } = await api.patch<AdminApplicationRow>(
      `/admin/applications/${id}/approve/`,
      {}
    );
    return data;
  },
  async rejectApplication(id: number | string, reason?: string) {
    const { data } = await api.patch<AdminApplicationRow>(
      `/admin/applications/${id}/reject/`,
      reason ? { reason } : {}
    );
    return data;
  },
  async listCampaigns(page: number) {
    const { data } = await api.get<Paginated<AdminCampaignRow>>(
      "/admin/campaigns/",
      { params: { page } }
    );
    return data;
  },
  async deleteCampaign(id: number | string) {
    await api.delete(`/admin/campaigns/${id}/`);
  },
  async listDonations(page: number) {
    const { data } = await api.get<Paginated<AdminDonationRow>>(
      "/admin/donations/",
      { params: { page } }
    );
    return data;
  },
};

/* ----------------- Fund Owner ----------------- */

export interface FundOwnerProfile {
  id: number;
  name: string;
  verified?: boolean;
  created_at?: string;
  email?: string | null;
  phone?: string | null;
  description?: string | null;
}

export interface FundRow {
  id: number;
  title?: string;
  name?: string;
  description?: string;
  goal_amount?: number;
  raised_amount?: number;
  status?: string;
  category?: string;
  country?: string;
  city?: string;
  address?: string;
  cover_image?: string | null;
  supporting_document?: string | null;
  organization?: number;
  organization_name?: string;
  rejection_reason?: string | null;
  created_at: string;
}

export interface FundOwnerDonationRow {
  id: number;
  amount: number;
  donor_username: string;
  donor_email: string;
  campaign?: number;
  campaign_name: string;
  created_at: string;
}

async function safeGet<T>(url: string, params?: Record<string, unknown>): Promise<T | null> {
  try {
    const { data } = await api.get<T>(url, { params });
    return data;
  } catch (err) {
    const status = (err as AxiosError).response?.status;
    if (status === 404) return null;
    throw err;
  }
}

const fundOwner = {
  async getProfile(): Promise<FundOwnerProfile | null> {
    return safeGet<FundOwnerProfile>("/api/fund-owner/profile/");
  },
  async updateProfile(data: Partial<FundOwnerProfile>) {
    const { data: res } = await api.patch<FundOwnerProfile>(
      "/api/fund-owner/profile/",
      data
    );
    return res;
  },
  async listFunds(page: number) {
    const tryUrls = ["/api/funds/", "/api/fund-owner/my-funds/"];
    let lastErr: unknown = null;
    for (const url of tryUrls) {
      try {
        const { data } = await api.get<Paginated<FundRow>>(url, { params: { page } });
        return data;
      } catch (err) {
        const status = (err as AxiosError).response?.status;
        if (status && status !== 404) throw err;
        lastErr = err;
      }
    }
    if (lastErr) throw lastErr;
    return { count: 0, next: null, previous: null, results: [] } as Paginated<FundRow>;
  },
  async getFund(id: number | string): Promise<FundRow | null> {
    const tryUrls = [`/api/funds/${id}/`, `/api/fund-owner/my-funds/${id}/`];
    for (const url of tryUrls) {
      const data = await safeGet<FundRow>(url);
      if (data) return data;
    }
    return null;
  },
  async createFund(formData: FormData) {
    const tryUrls = ["/api/funds/", "/api/fund-owner/my-funds/"];
    let lastErr: unknown = null;
    for (const url of tryUrls) {
      try {
        const { data } = await api.post<FundRow>(url, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return data;
      } catch (err) {
        const status = (err as AxiosError).response?.status;
        if (status && status !== 404) throw err;
        lastErr = err;
      }
    }
    if (lastErr) throw lastErr;
    throw new Error("Create fund endpoint not available");
  },
  async updateFund(id: number | string, formData: FormData) {
    const tryUrls = [`/api/funds/${id}/`, `/api/fund-owner/my-funds/${id}/`];
    let lastErr: unknown = null;
    for (const url of tryUrls) {
      try {
        const { data } = await api.patch<FundRow>(url, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return data;
      } catch (err) {
        const status = (err as AxiosError).response?.status;
        if (status && status !== 404) throw err;
        lastErr = err;
      }
    }
    if (lastErr) throw lastErr;
    throw new Error("Update fund endpoint not available");
  },
  async listDonations(page: number) {
    const { data } = await api.get<Paginated<FundOwnerDonationRow>>(
      "/api/fund-owner/donations/",
      { params: { page } }
    );
    return data;
  },
};

/* ----------------- Users (me) ----------------- */

export interface MeUser {
  id: number;
  username: string;
  email: string | null;
  name: string;
  role: "admin" | "fund_owner" | "donor" | string;
  is_active?: boolean;
  is_verified?: boolean;
  is_blocked?: boolean;
  created_at?: string;
  organization?: {
    id: number;
    name: string;
    verified?: boolean;
    created_at?: string;
  } | null;
}

const users = {
  async getMe() {
    const { data } = await api.get<MeUser>("/api/users/me/");
    return data;
  },
  async updateMe(payload: { username?: string; email?: string | null }) {
    const { data } = await api.patch<MeUser>("/api/users/me/", payload);
    return data;
  },
};

/* ----------------- Auth (change password) ----------------- */

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
  confirm_password: string;
}

async function changePassword(payload: ChangePasswordPayload) {
  const { data } = await api.post<{ message: string }>(
    "/api/auth/change-password/",
    payload
  );
  return data;
}

export const apiService = {
  login,
  logout,
  refreshToken,
  changePassword,
  admin,
  fundOwner,
  users,
};

export default apiService;
