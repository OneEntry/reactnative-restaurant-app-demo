[Back to README](../README.md)

# How the user's state is implemented in the app?

## What is the User State?

The **user state** is an object associated with each user. 
It allows you to store custom data for a user, and you can update it using the `updateUser` API/SDK endpoint. For more information about users: [Users Documentation](http://doc.oneentry.cloud/docs/category/users).

---

## Structure of the User State

In our application, the user state contains two main fields:

1. **Favorites (Delivery)**
    - A simple array of IDs representing the user's favorite items.
    - Example: `[1, 2, 3]`

2. **Cart (Delivery)**
    - An array of objects, where each object represents an item in the cart. Each object has the following structure:
    - Example:
      ```json
      [
        { "id": 1, "quantity": 2, "selected": true },
        { "id": 2, "quantity": 1, "selected": false }
      ]
      ```
3. **Viewed (Menu)**
    - An object where the keys are the item IDs and the values are booleans.
    - Example: `{ 1: true, 2: true }`

---

## Managing the User State in the Application

To manage the user state within the application, we use the **[userStateSlice]** in Redux. This slice provides:
- **Actions**: Functions to modify the cart and favorites.
- **Selectors**: Helper functions to extract specific parts of the state from the Redux store.

---

## Synchronizing the User State with the Server

While the Redux state manages the user state locally within the application, it does not automatically synchronize with the server.
To ensure that changes in the local state are reflected on the server look at **[useSyncUserState]** hook.

### How It Works:
1. The [useSyncUserState] hook is called inside the **[AuthContext]** which is the user authentication context.
2. On login the hook is *seeded* with the current server-side favorites and cart. Until that seed happens, local writes are not pushed — this prevents a cold-start with a stale MMKV cache from overwriting good server data.
3. **Wishlist** changes are pushed as a per-item **diff**: only newly added items are sent through `addWishlistItem` and newly removed items through `removeWishlistItem`. Requests are queued serially so a rapid `add X → remove X` cannot arrive on the server in the wrong order. This means concurrent changes from other clients (e.g. the web) are no longer clobbered.
4. **Cart** is still pushed as a full `setCart({items})`, but only when the snapshot actually changes. After a successful `createOrder` the cart is also cleared on the server explicitly, so the next login won't merge stale items back into Redux.
5. The **MMKV cache** mirrors the latest local state on every Redux change and is used as a fallback source of truth only when the server GET fails during hydration.

### Auth error recovery
If any user-scoped RTK query rejects with a session-expired signature (`jwt expired`, `unauthorized`, …), the [useAuthErrorHandler] hook clears the local session and routes the user to `/(auth)/sign_in`. Attach it in the screens that call user-scoped queries (e.g. `OrdersModal`) so the app never sits in a broken state with a dead token.

[useSyncUserState]: ../hooks/useSyncUserState.ts
[userStateSlice]: ../state/reducers/userStateSlice.ts
[AuthContext]: ../state/contexts/AuthContext.tsx
[useAuthErrorHandler]: ../hooks/useAuthErrorHandler.ts
