import type { CreateOrderRequest, OrderApiResponse } from "@/types";
import type {
  CheckoutPaymentMethods,
  CancelOrderRequest,
  CancelOrderResponse,
  OrdersApiResponse
} from "@/types/order.types";
import { baseApi } from "./base.api";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCheckoutPaymentMethods: builder.query<{ data: CheckoutPaymentMethods }, void>({
      query: () => "/checkout/payment-methods",
    }),

    createOrder: builder.mutation<OrderApiResponse, CreateOrderRequest>({
      query: (body) => ({
        url: body.items ? "/checkout/guest" : "/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: (result, _error, body) => result && body.cart_item_ids ? ["Cart", "Orders"] : [],
    }),

    getOrders: builder.query<OrdersApiResponse, { page?: number }>({
      query: ({ page = 1 }) => ({
        url: `/orders`,
        method: "GET",
        params: { page },
      }),
      providesTags: ["Orders"],
    }),

    // নির্দিষ্ট অর্ডারের ডিটেইলস ফেচ করার জন্য (id বা order_number দিয়ে ব্যাকএন্ড অনুযায়ী)
    getOrderById: builder.query<OrderApiResponse, string | number>({
      query: (id) => ({
        url: `/orders/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Orders", id }],
    }),

    // অর্ডার ক্যান্সেল করার মিউটেশন
    cancelOrder: builder.mutation<CancelOrderResponse, CancelOrderRequest>({
      query: ({ orderId, reason }) => ({
        url: `/orders/${orderId}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["Orders"],
    }),
  }),
});

export const { 
  useGetCheckoutPaymentMethodsQuery,
  useCreateOrderMutation, 
  useGetOrdersQuery, 
  useGetOrderByIdQuery, 
  useCancelOrderMutation 
} = orderApi;