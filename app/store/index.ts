import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "~/shared/api/baseApi";
import { sidebarReducer } from "~/features/sidebar/model/sidebarSlice";
import { authReducer } from "~/features/auth/model/authSlice";
import { themeReducer } from "~/features/theme/model/themeSlice";
import { profileReducer } from "~/features/fund-owner/model/profileSlice";
import { fundsReducer } from "~/features/fund-owner/model/fundsSlice";
import { sessionReducer } from "~/features/fund-owner/model/sessionSlice";

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    sidebar: sidebarReducer,
    auth: authReducer,
    theme: themeReducer,
    fundOwnerProfile: profileReducer,
    fundOwnerFunds: fundsReducer,
    fundOwnerSession: sessionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
