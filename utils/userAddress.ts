export type UserAddressData = {
  address: string;
  flat: string;
  floor: string;
};

const EMPTY: UserAddressData = {address: '', flat: '', floor: ''};

// The OneEntry `user_address` attribute is `type: json`, but the updateUser endpoint
// requires the wire value to be a JSON-encoded string (matches nextjs-restaurant's
// `AddressSection` — see `components/profile/AddressSection.tsx:71`).
export const parseUserAddress = (raw: unknown): UserAddressData => {
  if (raw == null) return {...EMPTY};
  if (typeof raw !== 'string') return {...EMPTY};
  const trimmed = raw.trim();
  if (!trimmed) return {...EMPTY};
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        address: String((parsed as {address?: unknown}).address ?? ''),
        flat: String((parsed as {flat?: unknown}).flat ?? ''),
        floor: String((parsed as {floor?: unknown}).floor ?? ''),
      };
    }
  } catch {
    // Legacy plain-text address — treat as address only.
    return {address: trimmed, flat: '', floor: ''};
  }
  return {...EMPTY};
};

export const serializeUserAddress = (data: Partial<UserAddressData>): string =>
  JSON.stringify({
    address: data.address ?? '',
    flat: data.flat ?? '',
    floor: data.floor ?? '',
  });
