import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {IProductEntity} from 'oneentry/dist/products/productsInterfaces';

type ContentType = {
    restaurants_logo?: string;
    oneentry_logo?: string;
    [key: string]: any;
};

type initialStateType = {
    content: ContentType;
    systemProducts?: Record<string, IProductEntity>;
    redirectTo?: string;
};

const initialState: initialStateType = {
    content: [],
};

const SystemContentSlice = createSlice({
    name: 'system-content',
    initialState,
    reducers: {
        addStaticContent(state, action: PayloadAction<any[]>) {
            const attributes = action.payload.reduce((obj: Record<string, any>, item) => {
                obj[item.marker] = item?.localizeInfos?.value;
                return obj;
            }, {});

            state.content = {
                ...state.content,
                ...attributes
            }
        },

        addSystemProducts(state, action: PayloadAction<IProductEntity[]>) {
            state.systemProducts = action.payload.reduce((obj: Record<string, IProductEntity>, item) => {
                obj[item.templateIdentifier || item.id] = item;
                return obj;
            }, {});
        },
        addRedirectTo(state, action: PayloadAction<string>) {
            state.redirectTo = action.payload;
        },
    }
});

export default SystemContentSlice.reducer;

export const {addStaticContent, addSystemProducts, addRedirectTo} = SystemContentSlice.actions;
