# RN Restaurants — Developer Guide

Audience: an engineer joining this codebase.

## 1. Tech stack

| Layer | Choice | Version |
|---|---|---|
| Runtime | Expo SDK | ~57.0.7 |
| RN | react-native | 0.86.0 |
| UI / language | React | 19.2.3 |
| Router | expo-router (typed routes) | ~57.0.7 |
| Styling | NativeWind + Tailwind | 4.1.23 / 3.4.17 |
| State | Redux Toolkit | ^2.12.0 |
| Data fetching | RTK Query (`fakeBaseQuery`) | via RTK 2 |
| CMS SDK | oneentry | ^1.0.155 |
| Storage | react-native-mmkv (+ react-native-nitro-modules peer) | ^4.3.2 / ^0.36.1 |
| Animation | react-native-reanimated + react-native-worklets | 4.5.2 / ^0.11.1 |
| Push | @react-native-firebase/app + messaging, expo-notifications | ^25.1.0 / ~57.0.6 |
| Lists | @shopify/flash-list | 2.0.2 |
| Bottom sheet | @gorhom/bottom-sheet | ^5.2.14 |
| Maps | react-native-maps | 1.27.2 |
| Forms | Formik + Yup | ^2.4.9 / ^1.7.1 |
| Webview | react-native-webview (for Stripe) | 13.16.1 |
| Testing | jest + jest-expo | ^30 / ~57 |

See `package.json` for the full manifest.

---

## 2. Folder structure

```
.
├── app/                       # expo-router file-based routes
│   ├── (auth)/                # sign in / up / OTP / password reset stack
│   ├── (booking)/             # restaurants list, create/submit booking
│   ├── (delivery)/            # menu / cart / checkout / order / product / blog
│   ├── _layout.tsx            # root layout: providers, splash, error boundary
│   ├── index.tsx              # entry splash
│   ├── stripe_payment.tsx     # Stripe checkout web view
│   └── GlobalError.tsx        # error fallback surfaced via <Try />
├── api/
│   ├── api.ts                 # OneEntry SDK init (`defineOneEntry`), MMKV
│   ├── index.ts               # re-exports every RTK Query auto-generated hook
│   ├── methods/
│   │   ├── RTKApi.ts          # read/query endpoints
│   │   └── AuthRTKApi.ts      # auth mutations (injected into RTKApi)
│   └── utils/                 # helpers (getSearchParams, isError)
├── components/
│   ├── auth/                  # sign in/up/OTP UI
│   ├── content/
│   │   ├── booking/           # restaurants, booking form, summary
│   │   └── delivery/          # menu blocks, cart, checkout, order, modals
│   └── shared/                # buttons, inputs, tabbar, header, modal portal
├── hooks/                     # non-RTK app hooks (init data, notifications, sockets)
├── state/
│   ├── store.ts               # configureStore + listener + RTKApi middleware
│   ├── hooks.ts               # typed useAppSelector / useAppDispatch
│   ├── listeners.ts           # createListenerMiddleware
│   ├── contexts/              # AuthContext, TabBarContext
│   └── reducers/              # slices: userState, order, menu, catalogParams, restaurants, systemContent
├── constants/                 # colors, static config
├── utils/                     # registerForPushNotifications etc.
├── assets/                    # fonts, images
├── android/, ios/             # native projects (regenerate via prebuild)
├── app.json                   # Expo config
├── babel.config.js            # babel-preset-expo + nativewind + worklets plugin
├── metro.config.js
├── tailwind.config.js, global.css, nativewind-env.d.ts
├── GoogleService-Info.plist   # iOS Firebase (provide your own — not committed)
└── google-services.json       # Android Firebase (provide your own — not committed)
```

---

## 3. OneEntry SDK initialization

File: `api/api.ts`.

```ts
const url   = process.env.EXPO_PUBLIC_API_URL?.trim();
const token = process.env.EXPO_PUBLIC_API_KEY?.trim();

if (!url || !token) {
  throw new Error('OneEntry SDK init failed: EXPO_PUBLIC_API_URL and EXPO_PUBLIC_API_KEY must be set in .env');
}

export let api = defineOneEntry(url, {
  langCode: 'en_US',
  token,
  auth: {
    saveFunction,                                    // persists refresh token in MMKV
    refreshToken: storage.getString('refresh') || undefined,
  },
  errors: { isShell: false },
});
```

**Required env vars** (in `.env` at the project root):

```dotenv
EXPO_PUBLIC_API_URL=https://<your-project>.oneentry.cloud
EXPO_PUBLIC_API_KEY=<jwt from the OneEntry admin panel>
```

See `.env.example` for the up-to-date list of variables. This repo is not tied to any specific backend — point `EXPO_PUBLIC_API_URL` at your own OneEntry instance.

MMKV persistence:
- `refresh` — SDK refresh token, persisted by `saveFunction` in `api.ts`.
- Cart, order draft and system content live in RTK slices (`state/reducers/`) and are hydrated via `hooks/useSyncUserState.ts`.

---

## 4. RTK Query pattern

Both files use `createApi({ baseQuery: fakeBaseQuery() })` because we call the OneEntry SDK directly rather than raw `fetch`.

Read endpoints live in `api/methods/RTKApi.ts`. Auth mutations are **injected** into the same slice from `api/methods/AuthRTKApi.ts` (see `RTKApi.injectEndpoints(...)`).

### Adding a new endpoint

1. Open `api/methods/RTKApi.ts` (or `AuthRTKApi.ts` for auth).
2. Add a builder entry using the same shape as existing ones:

```ts
getSomething: build.query<ReturnType, { arg: string }>({
  queryFn: async ({ arg }) => {
    try {
      const result = await api.SomeNamespace.method(arg);
      if (isError(result)) throw new Error(result?.message);
      return { data: result as ReturnType };
    } catch (e: any) {
      return { error: e.message };
    }
  },
}),
```

3. Export the auto-generated hook by adding it to the destructure in `api/index.ts`:

```ts
export const { useGetSomethingQuery, ... } = RTKApi && AuthRTKApi;
```

4. Consume in a component: `const { data, isLoading, error } = useGetSomethingQuery({ arg })`.

**Conventions:**
- Never let the SDK error escape untyped — always run it through `api/utils/isError.ts`.
- Return `{ data: undefined }` when an argument is missing (see `getPage`) so RTK doesn't fire a bad request.
- `keepUnusedDataFor: 0` at the slice level — caches are dropped on unmount by default. Override per-endpoint if needed.
- For dynamic search params, funnel through `api/utils/getSearchParams.ts`.

---

## 5. Runtime prerequisites

- **Xcode + iOS 18 simulator** for iOS (this codebase targets RN 0.86 + Firebase static frameworks; older simulators may not link).
- **Node** matching Expo SDK 57's tested range.
- **CocoaPods** installed via `sudo gem install cocoapods` or Homebrew.
- **Java 17 + Android SDK 34** for Android builds.
- **Metro must own port 8081**. If Metro from another RN project is on 8081, this app will silently pull the wrong bundle. See gotchas §7.
- **DNS**: on some developer machines the router DNS blocks `.cloud` — see gotchas §7.

---

## 6. Local setup

```bash
# 1. Install
yarn install

# 2. Environment
cp .env.example .env
# Fill in EXPO_PUBLIC_API_URL and EXPO_PUBLIC_API_KEY from your OneEntry dashboard.

# 3. Firebase configs (not committed — you provide your own):
#    - iOS:      GoogleService-Info.plist at project root
#    - Android:  google-services.json    at project root
# Both are wired via app.json (ios.googleServicesFile / android.googleServicesFile).

# 4. Regenerate native projects and run
npx expo prebuild --clean
npx expo run:ios          # or run:android

# 5. Metro dev server (separate terminal after native build is up)
npx expo start --dev-client
```

Before running, verify port 8081:

```bash
lsof -nP -iTCP:8081 -sTCP:LISTEN
# if occupied by another repo — kill <PID> first.
```

---

## 7. Upgrade / migration gotchas

Notes accumulated while bringing the app to Expo 57 / RN 0.86 / React 19.

- **`react-native-worklets 0.11.x` is a hard peer** for `react-native-reanimated ≥ 4.5.2`. Both are in `dependencies` and the plugin must be listed in `babel.config.js` (`'react-native-worklets/plugin'`).
- **`babel-preset-expo` must be present in `devDependencies`** even though it's only referenced from `babel.config.js`. Removing it "because unused" breaks the build.
- **`@babel/core` must stay `^7`, not `^8`**. Babel 8 is pre-release and is not compatible with `babel-preset-expo` on SDK 57.
- **`react-native-mmkv@4` moved to Nitro Modules** — you must install `react-native-nitro-modules` (peer). Version 4.3.2 is currently used with `react-native-nitro-modules@^0.36.1`.
- **`expo-router` on SDK 56+ blocks importing `@react-navigation/*` directly**. If any legacy imports remain, set `EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK=1` in `.env` as an escape hatch.
- **`PlatformPressable` from `@react-navigation/elements` requires `NavigationContainer` context** — inside expo-router there's no such container in the tree. Use plain RN `Pressable` for tab bar / header buttons.
- **OneEntry SDK ≥ 1.0.154 throws synchronously in `defineOneEntry` if `url` or `token` is empty.** We validate before calling — see `api/api.ts:24`.
- **iOS Firebase static frameworks**: `expo-build-properties` sets `ios.useFrameworks: static` in `app.json`. Do not remove — Firebase pods rely on it.
- **Metro cache after upgrades**: `npx expo start --dev-client --clear` after any of the above.

---

## 8. Useful commands

```bash
# Kill orphaned Metro instances from other RN apps
lsof -nP -iTCP:8081 -sTCP:LISTEN
ps -p <PID> -o pid,command
kill <PID>

# Full rebuild
npx expo prebuild --clean && npx expo run:ios --device "iPhone 16"

# Type check
npx tsc --noEmit

# Lint
yarn lint
```

## 9. Where the state lives

- `state/reducers/systemContentSlice.ts` — CMS-driven static strings/images (attribute set `static_content`). Access via `useAppSelector(s => s.systemContentReducer.content.<marker>)`.
- `state/reducers/userStateSlice.ts` — cart, favourites, saved user form values.
- `state/reducers/orderSlice.ts` — draft order (delivery time, payment method, address).
- `state/reducers/catalogParamsSlice.ts` — active search / filters on the menu.
- `state/reducers/restaurantsSlice.ts` — selected restaurant for booking.
- `state/reducers/menuSlice.ts` — categorized delivery/booking navigation menus fetched in `useGetInitData`.
- `state/contexts/AuthContext.tsx` — user session, sign in / log out, FCM token registration.
