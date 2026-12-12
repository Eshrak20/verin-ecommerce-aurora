import { cartSync } from "./cartSync";
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api";
import { authReducer } from "./slices";
import paginationReducer from "./slices/pagination.slice"; // আপনার বিদ্যমান ফাইলটির সঠিক পাথ
import settingsReducer from "./slices/settings.slice";
import wishlistReducer from "./slices/wishlist.slice";
import { wishlistSync } from "./wishlistSync";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    settings: settingsReducer,
    pagination: paginationReducer, // আপনার বিদ্যমান পেজিনেশন রিডিউসার
    wishlist: wishlistReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(cartSync.middleware, wishlistSync.middleware)
      .concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
