import {createListenerMiddleware} from '@reduxjs/toolkit';
import {initializeUserState} from '@/state/reducers/userStateSlice';
import {RTKApi} from '@/api/methods/RTKApi';
import {addSystemProducts} from '@/state/reducers/systemContentSlice';


export const listenerMiddleware = createListenerMiddleware();


listenerMiddleware.startListening({
  actionCreator: initializeUserState,
  effect: async (action, listenerApi) => {
    const {dispatch} = listenerApi;

    const response = await dispatch(
      RTKApi.endpoints.getProductsByPageUrl.initiate({pageUrl: 'services'})
    ).unwrap();

    dispatch(addSystemProducts(response));
  },
});
