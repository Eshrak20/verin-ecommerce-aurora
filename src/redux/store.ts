import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api";
import { authReducer } from "./slices";
import paginationReducer from "./slices/pagination.slice"; // আপনার বিদ্যমান ফাইলটির সঠিক পাথ
import settingsReducer from "./slices/settings.slice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    settings: settingsReducer,
    pagination: paginationReducer, // আপনার বিদ্যমান পেজিনেশন রিডিউসার
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;