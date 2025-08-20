import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {IPagesEntity} from 'oneentry/dist/pages/pagesInterfaces';
import {RootState} from '@/state/store';

type initialStateType = {
  restaurants: IPagesEntity[];
};

const initialState: initialStateType = {
  restaurants: [],
};

const restaurantsSlice = createSlice({
  name: 'system-content',
  initialState,
  reducers: {
    clearRestaurants(state) {
      state.restaurants = [];
    },
    addUniqueRestaurants(state, action: PayloadAction<IPagesEntity[]>) {
      const existingIds = new Set(state.restaurants.map(r => r.id));
      const newRestaurants = action.payload.filter(r => !existingIds.has(r.id));
      state.restaurants.push(...newRestaurants);
    }
  }
});

export default restaurantsSlice.reducer;

export const { clearRestaurants, addUniqueRestaurants } = restaurantsSlice.actions;

export const selectRestaurantById = (id: number) => (state: RootState): IPagesEntity | undefined => {
  return state.restaurantsReducer.restaurants.find(restaurant => restaurant.id === id);
};
