import {defineOneEntry} from 'oneentry';
import {createMMKV} from 'react-native-mmkv';

export const storage = createMMKV();

const url = process.env.EXPO_PUBLIC_API_URL?.trim();
const token = process.env.EXPO_PUBLIC_API_KEY?.trim();

if (!url || !token) {
  throw new Error(
    'OneEntry SDK init failed: EXPO_PUBLIC_API_URL and EXPO_PUBLIC_API_KEY must be set in .env',
  );
}

const REFRESH_KEY = 'refresh';
const ACCESS_KEY = 'access';

/**
 * `saveFunction` — SDK calls it on every successful `/refresh` rotation, so
 * MMKV always has the latest refresh token. This is the canonical OneEntry
 * pattern (see rules/tokens.md) — without it, a rotated token stays in SDK
 * state only and gets lost on next cold start.
 */
const saveFunction = (refreshToken: string) => {
  if (refreshToken) {
    storage.set(REFRESH_KEY, refreshToken);
  } else {
    storage.remove(REFRESH_KEY);
  }
};

// Read the persisted refresh token at module load so the SDK can restore the
// session via proactive-refresh on the very first authenticated request.
const persistedRefresh = storage.getString(REFRESH_KEY);

export const api = defineOneEntry(url, {
  langCode: 'en_US',
  token,
  ...(persistedRefresh ? {auth: {refreshToken: persistedRefresh, saveFunction}} : {auth: {saveFunction}}),
});

export const setUserTokens = (accessToken?: string, refreshToken?: string) => {
  const state: any = (api.AuthProvider as any)?.state;
  if (!state) return;
  state.accessToken = accessToken || undefined;
  state.refreshToken = refreshToken || undefined;
  if (refreshToken) storage.set(REFRESH_KEY, refreshToken);
  if (accessToken) storage.set(ACCESS_KEY, accessToken);
};

export const clearUserTokens = () => {
  const state: any = (api.AuthProvider as any)?.state;
  if (state) {
    state.accessToken = undefined;
    state.refreshToken = undefined;
  }
  storage.remove(REFRESH_KEY);
  storage.remove(ACCESS_KEY);
};
