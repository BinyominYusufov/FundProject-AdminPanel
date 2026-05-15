import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UserRole = "ADMIN" | "FUND_OWNER";

export type ApiUserRole = "admin" | "fund_owner";

export interface LoginUserPayload {
  id: number;
  username: string;
  email: string | null;
  name: string;
  role: ApiUserRole;
}

interface AuthState {
  isAuthenticated: boolean;
  role: UserRole | null;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    initials: string;
  } | null;
}

function apiRoleToAppRole(role: ApiUserRole): UserRole {
  return role === "admin" ? "ADMIN" : "FUND_OWNER";
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
}

function loadInitialState(): AuthState {
  const defaultState: AuthState = {
    isAuthenticated: false,
    role: null,
    user: null,
  };
  if (typeof window === "undefined") return defaultState;
  const token = localStorage.getItem("access_token");
  const raw = localStorage.getItem("auth");
  if (!token || !raw) return defaultState;
  try {
    const parsed = JSON.parse(raw) as AuthState;
    if (!parsed?.isAuthenticated || !parsed?.user) return defaultState;
    return parsed;
  } catch {
    return defaultState;
  }
}

const initialState: AuthState = loadInitialState();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess(
      state,
      action: PayloadAction<{
        user: LoginUserPayload;
        access: string;
        refresh: string;
      }>
    ) {
      const { user, access, refresh } = action.payload;
      const appRole = apiRoleToAppRole(user.role);
      state.isAuthenticated = true;
      state.role = appRole;
      state.user = {
        id: String(user.id),
        name: user.name,
        email: user.email ?? "",
        role: appRole,
        initials: initialsFromName(user.name),
      };
      if (typeof window !== "undefined") {
        localStorage.setItem("access_token", access);
        localStorage.setItem("refresh_token", refresh);
        localStorage.setItem("auth", JSON.stringify(state));
      }
    },
    logout(state) {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("auth");
      }
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export const authReducer = authSlice.reducer;
