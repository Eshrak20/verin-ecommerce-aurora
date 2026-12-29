import { getAuthToken, getAuthTokenType } from "@/lib/authCookie";
import { showToast } from "@/lib/notifications";
import { logout } from "@/redux/slices/auth.slice";
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryApi,
  type FetchArgs,
} from "@reduxjs/toolkit/query/react";

const API_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL as string;
const API_TOKEN = import.meta.env.VITE_API_TOKEN as string | undefined;
const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  // The API authenticates with api_token + bearer credentials. Do not send the
  // Laravel web-session cookie cross-origin; that makes Laravel apply its web
  // CSRF middleware to API mutations and return a misleading 419 response.
  prepareHeaders: (headers) => {
    headers.set("Accept", "application/json");
    if (API_TOKEN) headers.set("api_token", API_TOKEN);

    const authToken = getAuthToken();
    if (authToken) {
      headers.set("Authorization", `${getAuthTokenType() || "Bearer"} ${authToken}`);
    }

    return headers;
  },
});

const getRequestDetails = (args: string | FetchArgs) => {
  if (typeof args === "string") return { url: args, method: "GET" };
  return {
    url: args.url,
    method: (args.method ?? "GET").toUpperCase(),
  };
};

const isAuthEndpoint = (url: string) =>
  url.includes("/auth/login") ||
  url.includes("/auth/signup") ||
  url.includes("/auth/verify-otp") ||
  url.includes("/auth/resend-otp") ||
  url.includes("/auth/forgot-password") ||
  url.includes("/auth/reset-password") ||
  url.includes("/auth/logout");

const isProtectedEndpoint = (url: string) =>
  url.includes("/auth/myprofile") ||
  url.includes("/auth/update-profile") ||
  url.includes("/auth/change-password") ||
  url.includes("/auth/set-password") ||
  url.startsWith("/cart") ||
  url.startsWith("/orders") ||
  url.startsWith("/wishlist") ||
  url.includes("/wishlist") ||
  url.startsWith("/notifications") ||
  url.startsWith("/push-subscriptions") ||
  (url.includes("/reviews") && !url.endsWith("/reviews"));

const isAuthPage = () =>
  [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/register/verify-otp",
    "/auth/google/callback",
  ].some((path) => window.location.pathname.startsWith(path));

const handleUnauthorized = (
  api: BaseQueryApi,
  args: string | FetchArgs,
) => {
  const state = api.getState() as { auth?: { isAuthenticated?: boolean } };
  const authenticated = Boolean(state.auth?.isAuthenticated);

  if (!authenticated) return;

  api.dispatch(logout());

  if (
    isProtectedEndpoint(getRequestDetails(args).url) &&
    !isAuthEndpoint(getRequestDetails(args).url) &&
    !isAuthPage()
  ) {
    window.location.assign("/login");
  }
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    const getErrorDetail = (error: unknown) => {
      if (!error || typeof error !== "object") return undefined;
      if ("data" in error) return (error as { data?: unknown }).data;
      if ("error" in error) return (error as { error?: unknown }).error;
      return undefined;
    };

    const requestUrl = getRequestDetails(args).url;
    if (import.meta.env.DEV && requestUrl.startsWith("/notifications")) {
      const resultData = result.data as { data?: { data?: unknown[] } | unknown[] } | undefined;
      const records = Array.isArray(resultData?.data)
        ? resultData.data
        : Array.isArray(resultData?.data?.data)
          ? resultData.data.data
          : undefined;
      const unreadCount = (result.data as { data?: { unread_count?: number } } | undefined)?.data?.unread_count;
      console.info("[customer-notifications] request", {
        url: requestUrl,
        method: getRequestDetails(args).method,
        status: result.error?.status ?? "success",
        recordCount: records?.length,
        unreadCount,
        error: getErrorDetail(result.error),
      });
    }

    if (result.error?.status === 419) {
      showToast.error("Your session has expired. Please log in again.");
    }

    if (result.error?.status === 401) handleUnauthorized(api, args);

    return result;
  },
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
    "Orders",
    "Notifications",
  ],
  endpoints: () => ({}),
});
