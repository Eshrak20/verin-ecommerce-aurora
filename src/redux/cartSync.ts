import { readGuestCart, removeGuestQuantities, validateQuantity } from "@/lib/guestCart";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";
import { toast } from "sonner";
import { baseApi } from "./api/base.api";
import { cartApi } from "./api/cart.api";
import { productApi } from "./api/product.api";
import { logout, setCredentials } from "./slices/auth.slice";
import type { AppDispatch, RootState } from "./store";

export const cartSync = createListenerMiddleware();
const listen = cartSync.startListening.withTypes<RootState, AppDispatch>();
let synchronization: Promise<void> = Promise.resolve();
const pendingSessions = new Map<number, Promise<void>>();
export const waitForCartSync = () => synchronization;

listen({
  matcher: isAnyOf(setCredentials, logout),
  effect: (action, api) => {
    if (
      api.getOriginalState().auth.user?.id !== api.getState().auth.user?.id ||
      api.getOriginalState().auth.isAuthenticated !== api.getState().auth.isAuthenticated
    ) {
      api.dispatch(baseApi.util.resetApiState());
    }
    if (setCredentials.match(action)) synchronizeGuestCart(api.dispatch, api.getState);
  },
});

export function synchronizeGuestCart(dispatch: AppDispatch, getState: () => RootState) {
  const userId = getState().auth.user?.id;
  if (!getState().auth.isAuthenticated || !userId || !readGuestCart().length) return synchronization;
  const pending = pendingSessions.get(userId);
  if (pending) return pending;

  const merge = async () => {
    if (getState().auth.user?.id !== userId || !getState().auth.isAuthenticated || !readGuestCart().length) return;
    let failed = false;
    try {
      let cart = (await dispatch(cartApi.endpoints.getCart.initiate(undefined, {
        subscribe: false, forceRefetch: true,
      })).unwrap()).data;
      for (const item of readGuestCart()) {
        if (getState().auth.user?.id !== userId || !getState().auth.isAuthenticated) break;
        try {
          const { data: product } = await dispatch(productApi.endpoints.getProductDetails.initiate(item.slug, {
            subscribe: false, forceRefetch: true,
          })).unwrap();
          if (getState().auth.user?.id !== userId || !getState().auth.isAuthenticated) break;
          const variant = product.variants.find((entry) => entry.id === item.variant_id);
          const existing = cart.items.find((entry) => entry.sku === variant?.sku);
          const quantity = item.quantity + (existing?.quantity ?? 0);
          validateQuantity(variant, quantity);
          const response = existing
            ? await dispatch(cartApi.endpoints.updateCartItem.initiate({ cartItemId: existing.id, quantity })).unwrap()
            : await dispatch(cartApi.endpoints.addToCart.initiate({
                variant_id: item.variant_id, quantity: item.quantity,
              })).unwrap();
          if (!response.success) throw new Error(response.message);
          cart = response.data;
          removeGuestQuantities([item]);
        } catch (error) {
          failed = true;
          toast.error(getApiErrorMessage(error, "A guest cart item could not be synchronized."));
        }
      }
    } catch (error) {
      failed = true;
      toast.error(getApiErrorMessage(error, "Your guest cart could not be synchronized."));
    } finally {
      if (getState().auth.user?.id === userId && getState().auth.isAuthenticated) dispatch(cartApi.util.invalidateTags(["Cart"]));
    }
    if (!failed && getState().auth.user?.id === userId && getState().auth.isAuthenticated) toast.success("Guest cart synchronized.");
  };

  synchronization = synchronization.then(() =>
    navigator.locks ? navigator.locks.request("verin:guest-cart-sync", merge) : merge(),
  ).catch((error) => { toast.error(getApiErrorMessage(error)); })
    .finally(() => { pendingSessions.delete(userId); });
  pendingSessions.set(userId, synchronization);
  return synchronization;
}
