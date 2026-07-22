import {useEffect} from 'react';
import {useSelector} from 'react-redux';
import {RootState} from "@/state/store";
import {api, storage} from "@/api/api";
import {rawJsonFetch} from "@/api/utils/rawJsonFetch";
import type {CartItemType} from '@/state/reducers/userStateSlice';

const USER_STATE_CACHE_KEY = 'user_state_cache';

// Module-level gate — flipped to `true` only after we've successfully fetched
// the wishlist / cart from the server. Until then, any Redux write MUST NOT
// be pushed to the server (that would overwrite good server data with stale
// local cache on cold start when the SDK's GET fails).
let syncEnabled = false;

// Last known-synced state. Wishlist syncs per-item (add/remove diff) so we
// don't clobber concurrent changes from other clients (web). Cart still
// uses setCart for now — it also carries qty which needs a richer diff.
let syncedFavorites: number[] = [];
let lastCartSnapshot: string | null = null;

// Serial queue for wishlist mutations. Sending add/remove in parallel can
// re-order at the server (e.g. add X → remove X → server sees remove first,
// item survives). A serial chain keeps them ordered.
let wishlistQueue: Promise<unknown> = Promise.resolve();
const enqueueWishlist = (fn: () => Promise<unknown>) => {
  wishlistQueue = wishlistQueue.then(fn).catch((e) => {
    console.warn('wishlist sync step failed', e);
  });
};

export const enableUserStateSync = (seed?: {favorites?: number[]; cart?: CartItemType[]}) => {
  // Seed the diff baseline from what we just fetched from the server so the
  // first user-triggered change only sends the delta, not the whole list.
  syncedFavorites = Array.isArray(seed?.favorites) ? [...(seed!.favorites as number[])] : [];
  lastCartSnapshot = seed?.cart ? JSON.stringify(seed.cart.map(c => ({id: c.id, quantity: c.quantity}))) : null;
  syncEnabled = true;
};

export const disableUserStateSync = () => {
  syncEnabled = false;
  syncedFavorites = [];
  lastCartSnapshot = null;
};

export const useSyncUserState = () => {
  const userState = useSelector((state: RootState) => state.userStateReducer);

  const cart = userState.cart;
  const favorites = userState.favorites;
  const isUser = userState.isUser;

  useEffect(() => {
    if (!isUser) return;

    // Mirror locally regardless of the sync gate — MMKV always tracks the
    // latest local state so a subsequent cold start has a fallback if the
    // server GET fails.
    try {
      storage.set(USER_STATE_CACHE_KEY, JSON.stringify({
        cart,
        favorites,
        viewed: userState.viewed,
      }));
    } catch {}

    if (!syncEnabled) return;

    // --- Wishlist: per-item diff ------------------------------------------
    const currentFavSet = new Set(favorites);
    const syncedFavSet = new Set(syncedFavorites);
    const added = favorites.filter(id => !syncedFavSet.has(id));
    const removed = syncedFavorites.filter(id => !currentFavSet.has(id));

    if (added.length || removed.length) {
      // Optimistically move the baseline so a rapid follow-up change doesn't
      // re-diff against a stale baseline and duplicate the request.
      syncedFavorites = [...favorites];

      for (const id of added) {
        enqueueWishlist(() => (api.Users as any).addWishlistItem({productId: id}));
      }
      for (const id of removed) {
        enqueueWishlist(() => (api.Users as any).removeWishlistItem(id));
      }
    }

    // --- Cart: still a full replace, but skip identical snapshots ---------
    const cartSnapshot = JSON.stringify((cart || []).map(c => ({id: c.id, quantity: c.quantity})));
    if (cartSnapshot !== lastCartSnapshot) {
      lastCartSnapshot = cartSnapshot;
      const cartItems = (cart || []).map((c: CartItemType) => ({
        productId: c.id,
        qty: c.quantity,
      }));
      (async () => {
        try {
          await api.Users.setCart({items: cartItems} as any);
        } catch (error) {
          console.warn('cart sync failed', error);
        }
      })();
    }
  }, [cart, favorites, isUser, userState.viewed]);
};

export const readCachedUserState = (): {
  cart?: CartItemType[];
  favorites?: number[];
  viewed?: Record<string, boolean>;
} | undefined => {
  try {
    const raw = storage.getString(USER_STATE_CACHE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

// --- fetchServerUserState -----------------------------------------------
// The SDK's `getCart` / `getWishlist` sometimes return `null` from RN because
// the SDK's JSON.parse chokes on the response body. We try the SDK first for
// its convenient normalisation, then fall back to a raw `fetch` (via
// `rawJsonFetch`) so we can tolerate any weird response encoding.

const isValidBucket = (v: any): v is {items: any[]} =>
  v && typeof v === 'object' && Array.isArray((v as {items: unknown}).items);

export const fetchServerUserState = async (): Promise<{
  cart?: CartItemType[];
  favorites?: number[];
}> => {
  // First pass: SDK.
  const [sdkCart, sdkWl] = await Promise.all([
    api.Users.getCart().catch(() => null),
    api.Users.getWishlist().catch(() => null),
  ]);

  // Second pass: raw fetch when SDK returned something unusable.
  const cartResp = isValidBucket(sdkCart) ? sdkCart : await rawJsonFetch('/api/content/users/me/cart');
  const wlResp = isValidBucket(sdkWl) ? sdkWl : await rawJsonFetch('/api/content/users/me/wishlist');

  return {
    cart: isValidBucket(cartResp)
      ? cartResp.items.map((i: any) => ({
          id: Number(i.productId),
          quantity: Number(i.qty ?? 1),
          selected: true,
        }))
      : undefined,
    favorites: isValidBucket(wlResp) ? wlResp.items.map((i: any) => Number(i.productId)) : undefined,
  };
};

export const clearCachedUserState = () => {
  storage.remove(USER_STATE_CACHE_KEY);
};
