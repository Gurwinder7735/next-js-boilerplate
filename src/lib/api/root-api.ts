import { createApi } from "@reduxjs/toolkit/query/react";
import { API_TAGS } from "./api.constants";
import { baseQueryWithReauth } from "./base-query-with-reauth";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [API_TAGS.SESSION, API_TAGS.SETTINGS, API_TAGS.HEALTH, API_TAGS.EXAMPLE],
  endpoints: () => ({}),
});
