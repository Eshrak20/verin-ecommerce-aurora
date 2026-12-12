import { getGuestWishlist, saveGuestWishlist } from "@/lib/guestWishlist";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { WishlistProduct } from "@/types";

export type GuestWishlistItem = WishlistProduct;

interface WishlistState {
  guestItems: GuestWishlistItem[];
  isSyncing: boolean;
}

const initialState: WishlistState = {
  guestItems: getGuestWishlist(),
  isSyncing: false,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addGuestItem: (state, action: PayloadAction<GuestWishlistItem>) => {
      if (state.guestItems.some((item) => item.id === action.payload.id)) return;
      state.guestItems.push(action.payload);
      saveGuestWishlist(state.guestItems);
    },
    removeGuestItem: (state, action: PayloadAction<number>) => {
      state.guestItems = state.guestItems.filter((item) => item.id !== action.payload);
      saveGuestWishlist(state.guestItems);
    },
    hydrateGuestItems: (state) => {
      state.guestItems = getGuestWishlist();
    },
    setWishlistSyncing: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
    },
  },
});

export const {
  addGuestItem,
  removeGuestItem,
  hydrateGuestItems,
  setWishlistSyncing,
} =
  wishlistSlice.actions;
export default wishlistSlice.reducer;
