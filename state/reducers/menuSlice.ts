import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {IMenusPages} from "oneentry/dist/menus/menusInterfaces";



type initialStateType = {
    isOpen: boolean;
    deliveryMenu: IMenusPages[];
    bookingMenu: IMenusPages[];

};

const initialState: initialStateType = {
    isOpen: false,
    deliveryMenu: [],
    bookingMenu: [],
};

const MenuSlice = createSlice({
    name: 'system-content',
    initialState,
    reducers: {
        changeBottomSheetSnap: (state, action: PayloadAction<number>) => {
            state.isOpen = action.payload > -1;
        },
        addDeliveryMenu: (state, action: PayloadAction<IMenusPages[]>) => {
            state.deliveryMenu = action.payload;
        },
        addBookingMenu: (state, action: PayloadAction<IMenusPages[]>) => {
            state.bookingMenu = action.payload;
        },
    }
});

export default MenuSlice.reducer;

export const {changeBottomSheetSnap, addDeliveryMenu, addBookingMenu} = MenuSlice.actions;
