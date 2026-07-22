import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {RootState} from '../store';

type AddToCartType = {
  id: number;
  quantity?: number;
  [key: string]: any;
};

/**
 * Interface for a cart item in the user's state.
 */
export interface CartItemType {
  id: number;
  quantity: number;
  selected: boolean;
}

/**
 * Interface for the user's state in the Redux store.
 */
export interface UserState {
  cart: CartItemType[]; // Array of cart items
  favorites: number[]; // Array of favorite product IDs
  viewed: Record<string, boolean>;
  isUser: boolean; // Indicates whether the user is logged in
  cartLength: number;
  cartTotal?: number;

}

const initialState: UserState = {
  cart: [],
  favorites: [],
  viewed: {},
  isUser: false,
  cartLength: 0,
};

/**
 * Creates a Redux slice for managing the user's state.
 */
const userStateSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    /**
     * Adds a product to the cart or increments its quantity if it already exists.
     *
     * @function addToCart
     * @param {UserState} state - The current state of the user's state slice.
     * @param {PayloadAction<AddToCartType>} action - The action payload containing the product details.
     */
    addToCart: (state, action: PayloadAction<AddToCartType>) => {
      const existing = state.cart.find(item => item.id === action.payload.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({
          id: action.payload.id,
          quantity: action.payload?.quantity || 1,
          selected: true,
        });
      }

      state.cartLength = Date.now();

    },
    /**
     * Removes a product from the cart by its ID.
     *
     * @function removeFromCart
     * @param {UserState} state - The current state of the user's state slice.
     * @param {PayloadAction<number>} action - The action payload containing the product ID.
     */
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.cart = state.cart.filter(item => item.id !== action.payload);
    },
    /**
     * Clears all items from the cart.
     *
     * @function clearCart
     * @param {UserState} state - The current state of the user's state slice.
     */
    clearCart: {
      reducer: (state: UserState) => {
        state.cart = [];
      },
      prepare: () => ({payload: undefined}),
    },
    /**
     * Decreases the quantity of a product in the cart by 1.
     *
     * @function decreaseQuantity
     * @param {UserState} state - The current state of the user's state slice.
     * @param {PayloadAction<number>} action - The action payload containing the product ID.
     */
    decreaseQuantity: (state, action: PayloadAction<number>) => {
      const item = state.cart.find(item => item.id === action.payload);
      if (item?.quantity && item?.quantity > 1) {
        item.quantity -= 1;
      }
    },
    /**
     * Toggles the selection status of a cart item.
     *
     * @function toggleCartItemSelect
     * @param {UserState} state - The current state of the user's state slice.
     * @param {PayloadAction<number>} action - The action payload containing the product ID.
     */
    toggleCartItemSelect: (state, action: PayloadAction<number>) => {
      const existing = state.cart.find(item => item.id === action.payload);
      if (existing) {
        const selected = existing.selected;
        existing.selected = !selected;
      }
    },
    /**
     * Toggles a product's favorite status.
     *
     * @function toggleFavorite
     * @param {UserState} state - The current state of the user's state slice.
     * @param {PayloadAction<number>} action - The action payload containing the product ID.
     */
    toggleFavorite: (state, action: PayloadAction<number>) => {
      const index = state.favorites.indexOf(action.payload);
      if (index === -1) {
        state.favorites.push(action.payload);
      } else {
        state.favorites.splice(index, 1);
      }
    },
    /**
     * Initializes the user's state with already existing user state.
     *
     * @function initializeUserState
     * @param {UserState} state - The current state of the user's state slice.
     * @param {PayloadAction<Partial<UserState>>} action - The action payload containing partial user state data.
     */
    initializeUserState: (state, action: PayloadAction<Partial<UserState>>) => {
      // Server is the source of truth for cart/favorites — merge server data
      // with any guest-added local items that aren't on the server yet, so
      // a shopper who added things while logged-out doesn't lose them on login.
      const incomingCart = action.payload?.cart || [];
      const incomingFavorites = action.payload?.favorites || [];
      const incomingViewed = action.payload?.viewed || {};

      const normalizedCart = incomingCart.map(item => ({
        ...item,
        selected: item.selected ?? true,
      }));

      // Server items first — local items are appended only if not already in
      // the server list. Prevents guest-cart from clobbering the authoritative
      // server state on repeated hydration.
      const serverIds = new Set(normalizedCart.map(i => i.id));
      const localOnly = state.cart.filter(i => !serverIds.has(i.id));
      const mergedCart = [...normalizedCart, ...localOnly];

      const serverFavSet = new Set(incomingFavorites);
      const localFavOnly = state.favorites.filter(id => !serverFavSet.has(id));
      const mergedFavorites = [...incomingFavorites, ...localFavOnly];

      return {
        favorites: mergedFavorites,
        cart: mergedCart,
        viewed: {...incomingViewed, ...state.viewed},
        isUser: true,
        cartLength: mergedCart.length,
      };
    },
    /**
     * Resets the user's state to its initial values.
     *
     * @function resetUserState
     * @param {UserState} state - The current state of the user's state slice.
     */
    resetUserState: {
      reducer: (_state: UserState) => ({
        ...initialState,
        isUser: false,
      }),
      prepare: () => ({payload: undefined}),
    },
    setCartTotal: (state, action: PayloadAction<number>) => {
      state.cartTotal = action.payload;
    },
    addViewed: (state, action: PayloadAction<string>) => {
      state.viewed[action.payload] = true;
    },
  },

});

export const {
  addToCart,
  removeFromCart,
  toggleFavorite,
  toggleCartItemSelect,
  initializeUserState,
  resetUserState,
  clearCart,
  decreaseQuantity,
  setCartTotal,
  addViewed,
} = userStateSlice.actions;

export default userStateSlice.reducer;

// Custom Selectors

export const getCartItemById = (state: RootState, id: number) => {
  return state.userStateReducer.cart.find(i => i.id === id);
};

export const checkFavoritesItemById = (state: RootState, id: number) => {
  return state.userStateReducer.favorites.includes(id);
};

export const isCartNotEmpty = (state: RootState) => {
  return !!state.userStateReducer.cart.length;
};

export const getCartLength = (state: RootState) => {
  return state.userStateReducer.cart.reduce(
    (count, product) => count + product.quantity,
    0,
  );
};
