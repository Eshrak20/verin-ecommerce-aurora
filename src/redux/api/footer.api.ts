import type { FooterApiResponse, FooterDetailApiResponse } from "@/types";
import { baseApi } from "./base.api";

export const footerApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getFooterInfo: builder.query<FooterApiResponse, void>({
            query: () => ({
                url: "/footer",
                method: "GET",
            }),
            providesTags: ["FooterApi"],
        }),

        getFooterDetails: builder.query<FooterDetailApiResponse, string>({
            query: (slug) => ({
                url: `/footer/${slug}`,
                method: "GET",
            }),
            providesTags: ["FooterApi"],
        }),
    }),
});

export const { useGetFooterInfoQuery, useGetFooterDetailsQuery } = footerApi;
