import type { SettingsApiResponse } from "@/types/settings.types";
import { baseApi } from "./base.api";

export const settingsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({

        getSettings: builder.query<SettingsApiResponse, void>({
            query: () => ({
                url: "/settings",
                method: "GET",
            }),
        }),
    }),
});

export const {
    useGetSettingsQuery,
} = settingsApi;