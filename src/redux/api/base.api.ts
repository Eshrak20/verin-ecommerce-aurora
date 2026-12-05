import { getAuthToken, getAuthTokenType } from "@/lib/authCookie";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;
const API_TOKEN = import.meta.env.VITE_BACKEND_API_TOKEN;

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,

    prepareHeaders: (headers) => {
      // Existing backend API token
      headers.set("api_token", API_TOKEN);

      // User authentication token
      const token = getAuthToken();
      const tokenType = getAuthTokenType() || "Bearer";

      if (token) {
        headers.set("Authorization", `${tokenType} ${token}`);
      }

      headers.set("Accept", "application/json");

      return headers;
    },
  }),
  tagTypes: [
    "HomeApi",
    "NavCatApi",
    "FooterApi",
    "ProductApi",
    "ProductReviews",
    "Wishlist",
    "ProductsFilterApi",
    "Profile",
    "Cart",
    "Orders"
  ],
  endpoints: () => ({}),
});
