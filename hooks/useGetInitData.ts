import {useAppDispatch} from "@/state/hooks";
import {useGetAttributesByMarkerQuery, useGetAuthProvidersQuery, useGetMenuQuery} from '@/api';
import {useEffect} from "react";
import {addStaticContent} from '@/state/reducers/systemContentSlice';
import {addBookingMenu, addDeliveryMenu} from '@/state/reducers/menuSlice';
import {IMenusPages} from "oneentry/dist/menus/menusInterfaces";



const UseGetInitData = () => {
    const {data: deliveryMenu, error: deliveryMenuError, isLoading} = useGetMenuQuery({marker: 'mobile_delivery'});
    const {data: bookingMenu, error: bookingMenuError} = useGetMenuQuery({marker: 'mobile_booking'});
    const {data: staticData, error: staticDataError} = useGetAttributesByMarkerQuery({setMarker: 'static_content'});

    const dispatch = useAppDispatch();

    useEffect(() => {
        if (staticData) {
            dispatch(addStaticContent(staticData));
        }
    }, [staticData]);

    useEffect(() => {
        if (deliveryMenu?.pages && (deliveryMenu?.pages as IMenusPages[])?.length) {
            dispatch(addDeliveryMenu(deliveryMenu.pages as IMenusPages[]));
        }
    }, [deliveryMenu]);

    useEffect(() => {
        if (bookingMenu?.pages && (bookingMenu?.pages as IMenusPages[])?.length) {
            dispatch(addBookingMenu(bookingMenu.pages as IMenusPages[]));
        }
    }, [bookingMenu]);

    // Do NOT throw on RTK errors here — this hook lives inside RootLayoutNav
    // which is wrapped by <Try catch={GlobalError}>. A synchronous throw would
    // unmount the entire subtree (including AuthProvider), wiping session state
    // mid-signIn and re-triggering the mount effect with a stale/bad response.
    useEffect(() => {
        if (deliveryMenuError || staticDataError || bookingMenuError) {
            console.warn('[useGetInitData] RTK error (logged, not thrown):', {
                deliveryMenuError,
                staticDataError,
                bookingMenuError,
            });
        }
    }, [deliveryMenuError, staticDataError, bookingMenuError]);

  return {
        isLoading
  };
};

export default UseGetInitData;
