import { createListenerMiddleware } from "@reduxjs/toolkit";
import { productApi } from "./api/product.api";
import { setCredentials, logout } from "./slices/auth.slice";
import { getGuestWishlist } from "@/lib/guestWishlist";
import { removeGuestItem, setWishlistSyncing } from "./slices/wishlist.slice";
import type { AppDispatch, RootState } from "./store";

export const wishlistSync = createListenerMiddleware();
const activeSyncs = new Map<number, Promise<void>>();

const syncForUser = async (
  userId: number,
  dispatch: AppDispatch,
  getState: () => unknown,
) => {
  const current = getState() as RootState;
  if (current.auth.user?.id !== userId || !current.auth.isAuthenticated) return;

  const guestItems = getGuestWishlist();
  if (!guestItems.length) return;

  dispatch(setWishlistSyncing(true));

  try {
    const existingIds = new Set<number>();
    let page = 1;
    let lastPage = 1;

    do {
      const existing = await dispatch(
        productApi.endpoints.getProductWishlist.initiate(
          { page },
          { forceRefetch: true },
        ),
      ).unwrap();
      existing.data.products.forEach((item) => existingIds.add(item.id));
      lastPage = existing.data.pagination.last_page;
      page += 1;
    } while (page <= lastPage);

    for (const item of guestItems) {
      const state = getState() as RootState;
      if (state.auth.user?.id !== userId || !state.auth.isAuthenticated) break;

      try {
        if (!existingIds.has(item.id)) {
          await dispatch(
            productApi.endpoints.addProductWishlist.initiate(item.slug),
          ).unwrap();
          existingIds.add(item.id);
        }
        const completedFor = getState() as RootState;
        if (
          completedFor.auth.user?.id === userId &&
          completedFor.auth.isAuthenticated
        ) {
          dispatch(removeGuestItem(item.id));
        }
      } catch {
        // Keep failed entries in localStorage so a later login can retry them.
      }
    }

    dispatch(productApi.util.invalidateTags(["Wishlist"]));
  } finally {
    const completedFor = getState() as RootState;
    if (completedFor.auth.user?.id === userId) {
      dispatch(setWishlistSyncing(false));
    }
  }
};

wishlistSync.startListening({
  actionCreator: setCredentials,
  effect: async (action, listenerApi) => {
    const userId = action.payload.user.id;
    const running = activeSyncs.get(userId);
    if (running) return running;

    const promise = syncForUser(
      userId,
      listenerApi.dispatch as AppDispatch,
      listenerApi.getState,
    )
      .catch(() => undefined)
      .finally(() => activeSyncs.delete(userId));
    activeSyncs.set(userId, promise);
    return promise;
  },
});

wishlistSync.startListening({
  actionCreator: logout,
  effect: async (_action, listenerApi) => {
    listenerApi.dispatch(productApi.util.resetApiState());
  },
});
