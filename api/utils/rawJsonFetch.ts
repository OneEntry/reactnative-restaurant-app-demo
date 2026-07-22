import {api} from '@/api/api';

// Some OneEntry endpoints return a body that the SDK's built-in
// JSON.parse can't handle from RN (BOM / leading control chars).
// When that happens the SDK swallows the parse error and returns an
// empty object, which downstream consumers misinterpret as "empty data".
//
// This helper hits the API directly with `fetch`, strips any junk before
// the first `{` or `[`, and returns the parsed JSON — or `null` if the
// request or parse still fails. Callers should treat `null` as "SDK's
// result is authoritative, don't override".
export const rawJsonFetch = async (path: string): Promise<any | null> => {
  try {
    const stateAny = (api as any).AuthProvider?.state ?? (api as any).state;
    const baseUrl = stateAny?.url;
    const appToken = stateAny?.token;
    const accessToken = stateAny?.accessToken;
    if (!baseUrl) return null;
    const resp = await fetch(`${baseUrl}${path}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-app-token': appToken ?? '',
        ...(accessToken ? {Authorization: `Bearer ${accessToken}`} : {}),
      },
    });
    if (resp.status >= 400) return null;
    const text = await resp.text();
    const cleaned = text.replace(/^[^\{\[]+/, '').trim();
    if (!cleaned) return null;
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
};
