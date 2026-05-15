import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "~/shared/api/axiosBaseQuery";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    "Donations",
    "Campaigns",
    "Users",
    "Verifications",
    "FundApplications",
    "Analytics",
    "Reports",
  ],
  endpoints: () => ({}),
});
