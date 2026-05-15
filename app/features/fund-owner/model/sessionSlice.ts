import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface FundOwnerSessionState {
  loaded: boolean;
  loading: boolean;
  error: string | null;
  profileId: number | null;
  profileName: string;
  isProfileComplete: boolean;
  isVerified: boolean;
  isBlocked: boolean;
  isActive: boolean;
}

const initialState: FundOwnerSessionState = {
  loaded: false,
  loading: false,
  error: null,
  profileId: null,
  profileName: "",
  isProfileComplete: false,
  isVerified: false,
  isBlocked: false,
  isActive: true,
};

interface HydratePayload {
  profile: {
    id?: number | null;
    name?: string | null;
    verified?: boolean | null;
  } | null;
  me: {
    is_active?: boolean | null;
    is_blocked?: boolean | null;
    is_verified?: boolean | null;
  } | null;
}

function computeIsComplete(name?: string | null): boolean {
  return !!(name && name.trim().length > 0);
}

const sessionSlice = createSlice({
  name: "fundOwnerSession",
  initialState,
  reducers: {
    setSessionLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setSessionError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    hydrateSession(state, action: PayloadAction<HydratePayload>) {
      const { profile, me } = action.payload;
      state.profileId = profile?.id ?? null;
      state.profileName = profile?.name ?? "";
      state.isProfileComplete = computeIsComplete(profile?.name);
      state.isVerified = !!(profile?.verified ?? me?.is_verified);
      state.isBlocked = !!me?.is_blocked;
      state.isActive = me?.is_active === undefined ? true : !!me.is_active;
      state.loaded = true;
      state.error = null;
    },
    markProfileComplete(state, action: PayloadAction<{ name: string; verified?: boolean }>) {
      state.profileName = action.payload.name;
      state.isProfileComplete = computeIsComplete(action.payload.name);
      if (action.payload.verified !== undefined) state.isVerified = action.payload.verified;
    },
    resetSession() {
      return initialState;
    },
  },
});

export const {
  setSessionLoading,
  setSessionError,
  hydrateSession,
  markProfileComplete,
  resetSession,
} = sessionSlice.actions;
export const sessionReducer = sessionSlice.reducer;
