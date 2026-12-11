import type {
  GuestOrderTracking,
  GuestTrackingRequest,
  OrderTracking,
  ParcelList,
  TrackingApiResponse,
} from "@/types/parcel.types";
import { baseApi } from "./base.api";

export const parcelApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getParcels: builder.query<TrackingApiResponse<ParcelList>, number>({
      query: (page) => ({ url: "/parcels", params: { page } }),
    }),

    getOrderTracking: builder.query<TrackingApiResponse<OrderTracking>, string>({
      query: (orderId) => `/orders/${encodeURIComponent(orderId)}/tracking`,
    }),

    trackGuestOrder: builder.mutation<
      TrackingApiResponse<GuestOrderTracking>,
      GuestTrackingRequest
    >({
      query: (body) => ({ url: "/orders/track", method: "POST", body }),
    }),
  }),
});

export const {
  useGetParcelsQuery,
  useGetOrderTrackingQuery,
  useTrackGuestOrderMutation,
} = parcelApi;
