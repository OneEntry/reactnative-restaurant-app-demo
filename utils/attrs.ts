import type {IAttributeValue, IAttributeValues} from 'oneentry/dist/base/utils';

type AttrOwner =
  | {attributeValues?: IAttributeValues}
  | IAttributeValues
  | undefined
  | null;

const asMap = (owner: AttrOwner): IAttributeValues | undefined => {
  if (!owner) return undefined;
  if ('attributeValues' in (owner as any) && (owner as any).attributeValues) {
    return (owner as {attributeValues: IAttributeValues}).attributeValues;
  }
  return owner as IAttributeValues;
};

export type OneentryImage = {
  size?: number;
  filename?: string;
  downloadLink: string;
  previewLink?: {preview?: string[]};
  defaultPreview?: string;
};

export type OneentryListItem = {
  title: string;
  value: string | number | null;
  extended?: {type: string | null; value: unknown};
};

const raw = (owner: AttrOwner, marker: string): IAttributeValue | undefined =>
  asMap(owner)?.[marker];

export const getStringAttr = (owner: AttrOwner, marker: string): string => {
  const v = raw(owner, marker)?.value;
  return typeof v === 'string' ? v : '';
};

export const getNumberAttr = (owner: AttrOwner, marker: string): number | undefined => {
  const v = raw(owner, marker)?.value;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
};

export const getListAttr = (owner: AttrOwner, marker: string): OneentryListItem[] => {
  const v = raw(owner, marker)?.value;
  return Array.isArray(v) ? (v as OneentryListItem[]) : [];
};

export const getImagesAttr = (owner: AttrOwner, marker: string = 'images'): OneentryImage[] => {
  const v = raw(owner, marker)?.value;
  if (Array.isArray(v)) return v as OneentryImage[];
  if (v && typeof v === 'object' && 'downloadLink' in v) return [v as OneentryImage];
  return [];
};

export const getImageDownloadLink = (
  owner: AttrOwner,
  marker: string = 'images',
): string | undefined => getImagesAttr(owner, marker)[0]?.downloadLink;

// Find the tab-bar icon image inside a page's attributeValues. Each page can
// use its own marker (`menu_icon`, `icon_book_a_table`, `icon_cart`, …), but
// pages also carry other images (banner, cover, gallery) that would look
// wrong shrunk to 24×24. So we require the marker to contain `icon` — the
// stable naming convention — and only fall back to an unfiltered scan if
// nothing icon-looking exists. Prefers `menu_icon` when present.
export const findFirstImageDownloadLink = (owner: AttrOwner): string | undefined => {
  const map = asMap(owner);
  if (!map) return undefined;

  const preferred = getImagesAttr(owner, 'menu_icon')[0]?.downloadLink;
  if (preferred) return preferred;

  const extract = (entry: any): string | undefined => {
    const value = entry?.value;
    if (Array.isArray(value) && value[0] && typeof value[0] === 'object' && 'downloadLink' in value[0]) {
      return (value[0] as OneentryImage).downloadLink;
    }
    if (value && typeof value === 'object' && 'downloadLink' in value) {
      return (value as OneentryImage).downloadLink;
    }
    return undefined;
  };

  for (const key of Object.keys(map)) {
    if (!/icon/i.test(key)) continue;
    const link = extract((map as any)[key]);
    if (link) return link;
  }
  return undefined;
};
