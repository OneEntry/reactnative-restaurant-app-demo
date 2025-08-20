import {createSelector, createSlice, PayloadAction} from '@reduxjs/toolkit';
import { IFilterParams } from 'oneentry/dist/products/productsInterfaces';
import {RootState} from '@/state/store';

export interface CatalogParamsState {
  search: string;
  filters: Record<string, IFilterParams>;
  priceMin: number;
  priceMax: number;
}

const initialState: CatalogParamsState = {
  search: '',
  filters: {},
  priceMin: 0,
  priceMax: 99,
};

interface AddFilterPayload {
  category: string;
  filter?: IFilterParams;
}

const catalogParamsSlice = createSlice({
  name: 'catalogParams',
  initialState,
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },

    addFilter: (state, action: PayloadAction<AddFilterPayload>) => {
      const { category, filter } = action.payload;
      if (filter) {
        state.filters = {
          ...state.filters,
          [category]: filter,
        };

      }
    },

    removeFilter: (state, action: PayloadAction<string>) => {
      delete state.filters[action.payload];
    },

    clearAllFilters: (state) => {
      state.filters = {};
    },
    setPrices: (state, action: PayloadAction<{min: number, max: number}>) => {
      state.priceMin = action.payload.min;
      state.priceMax = action.payload.max;
    },
  },
});

export const {
  setSearch,
  addFilter,
  removeFilter,
  clearAllFilters,
  setPrices,
} = catalogParamsSlice.actions;

export default catalogParamsSlice.reducer;

export const selectAllFilters = createSelector(
  (state: RootState) => state.catalogParamsReducer.filters,
  (filters) => {
    Object.values(filters);
  }
);
