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
const pendingSessions = new Map<string, Promise<void>>();
export const waitForCartSync = () => synchronization;

listen({
  matcher: isAnyOf(setCredentials, logout),
  effect: (action, api) => {
    if (api.getOriginalState().auth.token !== api.getState().auth.token) {
      api.dispatch(baseApi.util.resetApiState());
    }
    if (setCredentials.match(action)) synchronizeGuestCart(api.dispatch, api.getState);
  },
});

export function synchronizeGuestCart(dispatch: AppDispatch, getState: () => RootState) {
  const token = getState().auth.token;
  if (!token || !readGuestCart().length) return synchronization;
  const pending = pendingSessions.get(token);
  if (pending) return pending;

  const merge = async () => {
    if (getState().auth.token !== token || !readGuestCart().length) return;
    let failed = false;
    try {
      let cart = (await dispatch(cartApi.endpoints.getCart.initiate(undefined, {
        subscribe: false, forceRefetch: true,
      })).unwrap()).data;
      for (const item of readGuestCart()) {
        if (getState().auth.token !== token) break;
        try {
          const { data: product } = await dispatch(productApi.endpoints.getProductDetails.initiate(item.slug, {
            subscribe: false, forceRefetch: true,
          })).unwrap();
          if (getState().auth.token !== token) break;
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
      if (getState().auth.token === token) dispatch(cartApi.util.invalidateTags(["Cart"]));
    }
    if (!failed && getState().auth.token === token) toast.success("Guest cart synchronized.");
  };

  synchronization = synchronization.then(() =>
    navigator.locks ? navigator.locks.request("verin:guest-cart-sync", merge) : merge(),
  ).catch((error) => { toast.error(getApiErrorMessage(error)); })
    .finally(() => { pendingSessions.delete(token); });
  pendingSessions.set(token, synchronization);
  return synchronization;
}
