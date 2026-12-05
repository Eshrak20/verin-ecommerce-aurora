import type {
  AddProductWishlistApiResponse,
  CreateReviewApiResponse,
  ProductDetailsApiResponse,
  ProductListRequest,
  ProductListResponse,
  ProductSearchRequest,
  ProductSearchResponse,
  ProductReviewsApiResponse,
  WishlistApiResponse,
  WishlistCountApiResponse,
} from "@/types";
import { baseApi } from "./base.api";

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    getProductSearch: builder.query<ProductSearchResponse, ProductSearchRequest>({
      query: (body) => ({
        url: "/products/search",
        method: "POST",
        body,
      }),
      // providesTags: ["ProductsFilterApi"],
    }),

    getProductLists: builder.query<ProductListResponse, ProductListRequest>({
      query: (body) => ({
        url: `/products/filter`,
        method: "POST",
        body,
      }),
      providesTags: ["ProductsFilterApi"],
    }),

    // Get product details
    getProductDetails: builder.query<ProductDetailsApiResponse, string>({
      query: (slug) => ({
        url: `/products/${slug}`,
        method: "GET",
      }),
      providesTags: ["ProductApi"],
    }),

    // Create product review
    createProductReview: builder.mutation<
      CreateReviewApiResponse,
      { slug: string; formData: FormData }
    >({
      query: ({ slug, formData }) => ({
        url: `/products/${slug}/reviews`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { slug }) => [
        { type: "ProductReviews", id: slug },
      ],
    }),

    // Get product reviews
    getProductReviews: builder.query<
      ProductReviewsApiResponse,
      { slug: string; page: number }
    >({
      query: ({ slug, page }) => ({
        url: `/products/${slug}/reviews`,
        method: "GET",
        params: { page },
      }),
      providesTags: (_result, _error, { slug }) => [
        { type: "ProductReviews", id: slug },
      ],
    }),

    // Get product wishlist
    getProductWishlist: builder.query<
      WishlistApiResponse,
      { page?: number } | void
    >({
      query: (params) => ({
        url: "/wishlist",
        method: "GET",
        params: { page: params?.page ?? 1 },
      }),
      providesTags: ["Wishlist"],
    }),

    // Add product to wishlist
    addProductWishlist: builder.mutation<AddProductWishlistApiResponse, string>(
      {
        query: (slug) => ({
          url: `/products/${slug}/wishlist`,
          method: "POST",
        }),
        invalidatesTags: ["Wishlist"],
      },
    ),

    // Remove product from wishlist
    removeProductWishlist: builder.mutation<
      AddProductWishlistApiResponse,
      string
    >({
      query: (slug) => ({
        url: `/products/${slug}/wishlist`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),

    // উইশলিস্ট কাউন্ট এপিআই কুয়েরি হুক
    getWishlistCount: builder.query<WishlistCountApiResponse, void>({
      query: () => ({
        url: "/wishlist/count",
        method: "GET",
      }),
      providesTags: ["Wishlist"],
    }),
  }),
});

export const {
  useGetProductSearchQuery,
  useGetProductListsQuery,
  useGetProductDetailsQuery,
  useCreateProductReviewMutation,
  useGetProductReviewsQuery,
  useGetProductWishlistQuery,
  useAddProductWishlistMutation,
  useRemoveProductWishlistMutation,
  useGetWishlistCountQuery
} = productApi;
