import type {
  CustomerNotification,
  FirebaseConfigResponse,
  NotificationsResponse,
  UnreadCountResponse,
} from "@/types/notification.types";
import { baseApi } from "./base.api";

export interface PushSubscriptionRequest {
  provider: "firebase";
  token: string;
  device_id: string;
  platform: "web";
}

export interface NotificationsQueryArg {
  page?: number;
  // Cache isolation only. This value is never sent to the backend.
  userKey: string;
}

const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<NotificationsResponse, NotificationsQueryArg>({
      query: ({ page = 1 }) => ({ url: "/notifications", params: { page } }),
      providesTags: ["Notifications"],
    }),
    getUnreadNotificationCount: builder.query<UnreadCountResponse, string>({
      query: () => "/notifications/unread-count",
      providesTags: ["Notifications"],
    }),
    markNotificationRead: builder.mutation<void, number | string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),
    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({ url: "/notifications/read-all", method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),
    registerPushSubscription: builder.mutation<{ data?: { id?: string | number } }, PushSubscriptionRequest>({
      query: (body) => ({ url: "/push-subscriptions", method: "POST", body }),
    }),
    removePushSubscription: builder.mutation<void, string | number>({
      query: (id) => ({ url: `/push-subscriptions/${id}`, method: "DELETE" }),
    }),
    getFirebaseConfig: builder.query<FirebaseConfigResponse, void>({
      query: () => "/notifications/firebase-config",
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useRegisterPushSubscriptionMutation,
  useRemovePushSubscriptionMutation,
  useGetFirebaseConfigQuery,
} = notificationsApi;

export const normalizeNotifications = (response?: NotificationsResponse): CustomerNotification[] =>
  response?.data?.data ?? [];

export const getUnreadCount = (response?: UnreadCountResponse) => {
  if (typeof response?.data === "number") return response.data;
  return response?.data?.unread_count ?? response?.unread_count ?? 0;
};

export const normalizeFirebaseConfig = (response?: FirebaseConfigResponse) => {
  if (!response) return undefined;
  if (response.config) return response.config;
  if (response.data && "apiKey" in response.data) return response.data;
  return response.data?.firebase_config;
};

