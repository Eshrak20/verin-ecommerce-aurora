import type { AddToCartRequest, CartApiResponse } from "@/types/cart.types";
import { baseApi } from "./base.api";

export const cartApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getCart: builder.query<CartApiResponse, void>({
            query: () => ({
                url: `/cart`,
                method: "GET",
            }),
            providesTags: ["Cart"],
        }),

        addToCart: builder.mutation<CartApiResponse, AddToCartRequest>({
            query: (body) => ({
                url: `/cart/items`,
                method: "POST",
                body,
            }),
            invalidatesTags: ["Cart"],
        }),

        updateCartItem: builder.mutation<
            CartApiResponse,
            { cartItemId: number; quantity: number }
        >({
            query: ({ cartItemId, quantity }) => ({
                url: `/cart/items/${cartItemId}`,
                method: "PATCH",
                body: { quantity },
            }),
            invalidatesTags: ["Cart"],
        }),

        // 1. Remove individual cart item by cart_item_id
        removeCartItem: builder.mutation<CartApiResponse, number>({
            query: (cartItemId) => ({
                url: `/cart/items/${cartItemId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Cart"],
        }),

        // 2. Clear the entire cart
        clearCart: builder.mutation<CartApiResponse, void>({
            query: () => ({
                url: `/cart`,
                method: "DELETE",
            }),
            invalidatesTags: ["Cart"],
        }),
    }),
});

export const {
    useGetCartQuery,
    useAddToCartMutation,
    useUpdateCartItemMutation,
    useRemoveCartItemMutation,
    useClearCartMutation,
} = cartApi;