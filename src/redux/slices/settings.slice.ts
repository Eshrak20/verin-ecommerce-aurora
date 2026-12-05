import { createSlice } from "@reduxjs/toolkit";
import { settingsApi } from "../api";

interface BrandState {
  company_name: string | null;
  logo: string | null;
  favicon: string | null;
}

interface SettingsState {
  brand: BrandState | null;
}

const initialState: SettingsState = {
  brand: null,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addMatcher(
      settingsApi.endpoints.getSettings.matchFulfilled,
      (state, action) => {
        const { company_name, logo } = action.payload.data;
        state.brand = {
          company_name,
          logo: logo?.light_theme ?? null,
          favicon: logo?.favicon ?? null,
        };
      },
    );
  },
});

export default settingsSlice.reducer;