import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {IProductsEntity} from 'oneentry/dist/products/productsInterfaces';

type ContentType = {
    restaurants_logo?: string;
    oneentry_logo?: string;
    [key: string]: any;
};

type initialStateType = {
    content: ContentType;
    systemProducts?: Record<string, IProductsEntity>;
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
            // OneEntry attribute-set items expose text as `initialValue` (raw) or `localizeInfos.title`.
            // Guard against non-array payload — SDK/RTK can hand us `{}` or `null` when validation fails.
            const items = Array.isArray(action.payload) ? action.payload : [];
            const attributes = items.reduce((obj: Record<string, any>, item) => {
                obj[item.marker] = item?.initialValue ?? item?.localizeInfos?.title ?? item?.localizeInfos?.value;
                return obj;
            }, {});

            state.content = {
                ...state.content,
                ...attributes
            }
        },

        addSystemProducts(state, action: PayloadAction<IProductsEntity[]>) {
            const items = Array.isArray(action.payload) ? action.payload : [];
            state.systemProducts = items.reduce((obj: Record<string, IProductsEntity>, item) => {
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
