import type { AdvertisementPopupResponse, HomeApiResponse, NavbarResponse } from "@/types";
import { baseApi } from "./base.api";

export const homeApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getHomeMaterial: builder.query<HomeApiResponse, void>({
            query: () => ({
                url: "/home",
                method: "GET",
            }),
            providesTags: ["HomeApi"],
        }),

        getNavbarCategories: builder.query<NavbarResponse, void>({
            query: () => ({
                url: "/home/navbar",
                method: "GET",
            }),
            providesTags: ["NavCatApi"],
        }),

        getAdvertisementPopup: builder.query<AdvertisementPopupResponse, void>({
            query: () => ({
                url: "/advertisement-popup",
                method: "GET",
            }),
        }),
    }),
});

export const { useGetHomeMaterialQuery, useGetNavbarCategoriesQuery, useGetAdvertisementPopupQuery } = homeApi;