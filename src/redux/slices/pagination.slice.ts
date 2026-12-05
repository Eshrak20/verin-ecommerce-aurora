import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface PaginationState {
  pages: Record<string, number>; // যেমন: { wishlist: 1, orders: 1, payments: 1 }
}

const initialState: PaginationState = {
  pages: {},
};

const paginationSlice = createSlice({
  name: "pagination",
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<{ key: string; page: number }>) => {
      const { key, page } = action.payload;
      state.pages[key] = page;
    },
  },
});

export const { setPage } = paginationSlice.actions;
export default paginationSlice.reducer;