import {combineReducers, configureStore} from '@reduxjs/toolkit';
import systemContentReducer from './reducers/systemContentSlice';
import userStateReducer from './reducers/userStateSlice';
import menuReducer from './reducers/menuSlice';
import orderReducer from '@/state/reducers/orderSlice';
import catalogParamsReducer from '@/state/reducers/catalogParamsSlice';
import restaurantsReducer from '@/state/reducers/restaurantsSlice';
import {RTKApi} from "@/api/methods/RTKApi";
import { listenerMiddleware } from './listeners';

const rootReducer = combineReducers({
  systemContentReducer,
  catalogParamsReducer,
  menuReducer,
  userStateReducer,
  orderReducer,
  restaurantsReducer,
  [RTKApi.reducerPath]: RTKApi.reducer,
});

export const setupStore = () => {
  return configureStore({
    reducer: rootReducer,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware()
        .prepend(listenerMiddleware.middleware)
        .concat(RTKApi.middleware),
  });
};

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
