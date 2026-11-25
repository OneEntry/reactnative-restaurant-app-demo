import {createApi, fakeBaseQuery} from '@reduxjs/toolkit/query/react';
import {IBlockEntity} from 'oneentry/dist/blocks/blocksInterfaces';
import {api} from '@/api/api';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import {IMenusEntity} from 'oneentry/dist/menus/menusInterfaces';
import {
  IFilterParams,
  IProductsEntity,
  IProductsQueryBase,
  IProductsResponse,
} from 'oneentry/dist/products/productsInterfaces';
import {IUserEntity} from 'oneentry/dist/users/usersInterfaces';
import {IFormsEntity} from 'oneentry/dist/forms/formsInterfaces';
import {IAttributesSetsEntity} from 'oneentry/dist/attribute-sets/attributeSetsInterfaces';
import {
  IAccountsEntity,
  ISessionEntity,
} from 'oneentry/dist/payments/paymentsInterfaces';
import {
  IOrderByMarkerEntity,
  IOrdersByMarkerEntity,
} from 'oneentry/dist/orders/ordersInterfaces';
import {IPagesEntity} from 'oneentry/dist/pages/pagesInterfaces';
import {
  IFormByMarkerDataEntity,
  IFormsByMarkerDataEntity,
} from 'oneentry/dist/forms-data/formsDataInterfaces';
import {IContentFilter} from 'oneentry/dist/filters/filtersInterfaces';
import getSearchParams from '@/api/utils/getSearchParams';
import {rawJsonFetch} from '@/api/utils/rawJsonFetch';
import {Alert} from 'react-native';
import {isError} from '../utils/isError';

/**
 * ProductReview — normalised review record for the product page carousel.
 * Backend source: OneEntry FormsData for form marker `review_form` (moduleFormConfig id 2),
 * filtered by `entityIdentifier=<productId>` and `status=approved`.
 */
export type ProductReview = {
  id: number;
  author: string;
  date: string;
  rating: number;
  text: string;
};

const readFormField = (item: IFormByMarkerDataEntity, marker: string): unknown => {
  const fields = item.formData as unknown as Array<{marker?: unknown; value?: unknown}>;
  return fields?.find(f => f.marker === marker)?.value;
};

const readPlainText = (value: unknown): string => {
  if (Array.isArray(value)) {
    const first = value[0] as {plainValue?: unknown} | undefined;
    return typeof first?.plainValue === 'string' ? first.plainValue : '';
  }
  return typeof value === 'string' ? value : '';
};

const readNumber = (value: unknown): number => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

export const RTKApi = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery(),
  keepUnusedDataFor: 0,
  endpoints: build => ({
    getMenu: build.query<IMenusEntity, {marker: string}>({
      queryFn: async ({marker}) => {
        try {
          const result = await api.Menus.getMenusByMarker(marker);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          // The `menus/marker/*` endpoint returns pages with empty `attributeValues`,
          // so we hydrate each page individually to expose `menu_icon` for the tab bar.
          const enrichedPages = await Promise.all(
            (result.pages ?? []).map(async page => {
              if (!page?.pageUrl) return page;
              try {
                const full = await api.Pages.getPageByUrl(page.pageUrl);
                if (isError(full)) return page;
                return {...page, attributeValues: (full as any).attributeValues ?? {}};
              } catch {
                return page;
              }
            }),
          );

          return {data: {...result, pages: enrichedPages}};
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:28) e', e);
          return {error: e.message};
        }
      },
    }),

    getProducts: build.query<
      IProductsEntity[],
      {
        pageUrl?: string;
        filters?: IFilterParams[];
        search?: string;
        sortKey: 'id' | 'position' | 'title' | 'date' | 'price';
        sortOrder: 'DESC' | 'ASC';
        offset: number;
        available?: boolean;
        limit?: number;
      }
    >({
      queryFn: async ({
        pageUrl,
        limit,
        offset,
        sortKey,
        sortOrder,
        search,
        filters,
        available,
      }) => {
        try {
          if (!limit || (!search && !filters?.length)) {
            return {data: []};
          }

          const runQuery = async (paramList: IFilterParams[]) => {
            if (pageUrl) {
              return api.Products.getProductsByPageUrl(pageUrl, paramList, undefined, {
                offset: 0,
                limit: offset + limit,
                sortOrder,
                sortKey,
              });
            }
            return api.Products.getProducts(paramList, 'en_US', {
              offset: 0,
              limit: offset + limit,
              sortOrder,
              sortKey,
            });
          };

          // Group multi-select chips of the same attribute (e.g. `filter`) into an OR set:
          // OneEntry treats multiple IFilterParams as AND, so we fan out one request per value
          // and merge results deduped by id — mirrors the strategy in nextjs-restaurant.
          const byMarker = new Map<string, IFilterParams[]>();
          for (const f of filters ?? []) {
            // SDK ≥ 1.0.186: attributeMarker is optional (status-only filters have none) —
            // such filters are never fanned out and stay in `otherFilters`.
            if (!f.attributeMarker) continue;
            const list = byMarker.get(f.attributeMarker) ?? [];
            list.push(f);
            byMarker.set(f.attributeMarker, list);
          }
          const expansionMarker = [...byMarker.entries()].find(([, v]) => v.length > 1)?.[0];

          if (expansionMarker) {
            const expansionValues = byMarker.get(expansionMarker)!;
            const otherFilters = (filters ?? []).filter(f => f.attributeMarker !== expansionMarker);
            const results = await Promise.all(
              expansionValues.map(async singleFilter => {
                const body = getSearchParams({
                  search,
                  filters: [...otherFilters, singleFilter],
                  available,
                });
                const r = await runQuery(body);
                if (isError(r)) return [] as IProductsEntity[];
                return (r as IProductsResponse).items ?? [];
              }),
            );
            const seen = new Set<number>();
            const merged: IProductsEntity[] = [];
            for (const items of results) {
              for (const item of items) {
                if (!item.isVisible || seen.has(item.id)) continue;
                seen.add(item.id);
                merged.push(item);
              }
            }
            return {data: merged.slice(offset, offset + limit)};
          }

          const body = getSearchParams({search, filters, available});

          let result: IError | IProductsResponse;
          if (pageUrl) {
            result = await api.Products.getProductsByPageUrl(pageUrl, body, undefined, {
              offset,
              limit,
              sortOrder,
              sortKey,
            });
          } else {
            result = await api.Products.getProducts(body, 'en_US', {
              offset,
              limit,
              sortOrder,
              sortKey,
            });
          }

          if (isError(result)) {
            throw new Error(result?.message);
          }

          const products = (result as IProductsResponse)?.items?.filter(res => res.isVisible);
          return {data: products};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getOrderByID: build.query<
      IOrderByMarkerEntity,
      {marker: string; id: number}
    >({
      queryFn: async ({marker, id}) => {
        try {
          const result = await api.Orders.getOrderByMarkerAndId(marker, id);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          // SDK sometimes returns an empty object when its JSON.parse chokes
          // on the RN response body — fall back to a raw fetch that strips
          // any leading junk, otherwise the confirmation screen stays blank.
          if (result && typeof result === 'object' && (result as any).id) {
            return {data: result};
          }
          const raw = await rawJsonFetch(
            `/api/content/orders-storage/marker/${marker}/orders/${id}?langCode=en_US`,
          );
          if (raw && typeof raw === 'object' && raw.id) {
            return {data: raw as IOrderByMarkerEntity};
          }
          throw new Error('Order not found');
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:121) e', e);
          return {error: e.message};
        }
      },
    }),

    getPage: build.query<IPagesEntity, {pageUrl?: string}>({
      queryFn: async ({pageUrl}) => {
        try {
          if (!pageUrl) {
            return {data: undefined};
          }
          const result = await api.Pages.getPageByUrl(pageUrl);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IPagesEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getPageById: build.query<IPagesEntity, {id?: number}>({
      queryFn: async ({id}) => {
        try {
          if (!id) {
            return {data: undefined};
          }
          const result = await api.Pages.getPageById(id);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IPagesEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getBlockByMarker: build.query<
      IBlockEntity,
      {marker: string; offset?: number; limit?: number; langCode?: string}
    >({
      queryFn: async ({marker, offset, limit, langCode}) => {
        try {
          const result = await api.Blocks.getBlockByMarker(
            marker,
            langCode,
            offset,
            limit,
          );

          if (isError(result)) {
            throw new Error(result?.message);
          }
          return {data: result as IBlockEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getProductsByPageUrl: build.query<
      IProductsEntity[],
      {pageUrl: string; filters?: IFilterParams[]; query?: IProductsQueryBase}
    >({
      queryFn: async ({pageUrl, filters, query}) => {
        try {
          const result = await api.Products.getProductsByPageUrl(
            pageUrl,
            filters,
            undefined,
            query,
          );

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: (result as IProductsResponse).items};
        } catch (e) {
          return {error: e};
        }
      },
    }),

    getProductById: build.query<IProductsEntity, {id: number}>({
      queryFn: async ({id}) => {
        try {
          const result = await api.Products.getProductById(id);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IProductsEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getProductsByIds: build.query<IProductsEntity[], {ids: number[]}>({
      queryFn: async ({ids}) => {
        if (!ids?.length) return {data: []};
        try {
          const result = await api.Products.getProductsByIds(ids.join(','));
          if (isError(result)) throw new Error(result?.message);
          return {data: (Array.isArray(result) ? result : []) as IProductsEntity[]};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getMe: build.query<IUserEntity, void>({
      queryFn: async () => {
        try {
          const result = await api.Users.getUser();

          if (!result || (result as IError)?.statusCode >= 400) {
            throw new Error((result as IError)?.message);
          }
          return {data: result as IUserEntity};
        } catch (e: any) {
          return {error: e?.message};
        }
      },
    }),

    getFormByMarker: build.query<IFormsEntity, {marker: string}>({
      queryFn: async ({marker}) => {
        try {
          const result = await api.Forms.getFormByMarker(marker);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IFormsEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getSingleAttributeInSetByMarker: build.query<
      IAttributesSetsEntity,
      {setMarker: string; attributeMarker: string}
    >({
      queryFn: async ({setMarker, attributeMarker}) => {
        try {
          const result = await api.AttributesSets.getSingleAttributeByMarkerSet(
            setMarker,
            attributeMarker,
          );

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IAttributesSetsEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getAccounts: build.query<IAccountsEntity[], {}>({
      queryFn: async () => {
        try {
          const result = await api.Payments.getAccounts();

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IAccountsEntity[]};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getPaymentSessionById: build.query<ISessionEntity, {id?: number}>({
      queryFn: async ({id}) => {
        try {
          if (id === undefined) {
            return {data: undefined};
          }
          const result = await api.Payments.getSessionById(id);
          if (isError(result)) {
            throw new Error(result?.message);
          }
          return {data: result as ISessionEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getUserOrders: build.query<IOrdersByMarkerEntity, {marker: string}>({
      queryFn: async ({marker}) => {
        try {
          const result = await api.Orders.getAllOrdersByMarker(marker);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IOrdersByMarkerEntity};
        } catch (e: any) {
          // Let the caller decide how to react (useAuthErrorHandler kicks the
          // user to sign-in on `jwt expired`; other callers can show a retry).
          // Alert.alert here would spam a modal on every re-render.
          return {error: e.message};
        }
      },
    }),

    getAttributesByMarker: build.query<
      IAttributesSetsEntity[],
      {setMarker: string}
    >({
      queryFn: async ({setMarker}) => {
        try {
          const result =
            await api.AttributesSets.getAttributesByMarker(setMarker);

          if (isError(result)) {
            throw new Error(result?.message);
          }
          // SDK sometimes fails to JSON-parse the response body from RN
          // (BOM / leading control chars) and quietly returns an empty
          // object; also some deployments wrap the array as {items:[...]}.
          // Fall back to a raw fetch so the real payload still gets through.
          const asItems = (v: any): any[] | null => {
            if (Array.isArray(v)) return v;
            if (v && Array.isArray(v.items)) return v.items;
            return null;
          };
          const sdkArr = asItems(result);
          if (sdkArr) {
            return {data: sdkArr as unknown as IAttributesSetsEntity[]};
          }
          const raw = await rawJsonFetch(
            `/api/content/attributes-sets/${setMarker}/attributes?langCode=en_US`,
          );
          const rawArr = asItems(raw);
          return {data: (rawArr as unknown as IAttributesSetsEntity[]) ?? []};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getPagesByUrls: build.query<IPagesEntity[], {urls: string[]}>({
      queryFn: async ({urls}) => {
        try {
          let result = await Promise.all(
            urls.map(url => {
              return api.Pages.getPageByUrl(url);
            }),
          );

          if (result[0] === undefined) {
            throw new Error('No products found');
          }

          if ((result[0] as IError)?.statusCode >= 400) {
            throw new Error((result[0] as IError)?.message);
          }

          return {data: result as IPagesEntity[]};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    /**
     * getProductReviews — approved reviews for a product from OneEntry FormsData.
     * Marker `review_form` and formModuleConfigId 2 are declared on the product
     * entity under `moduleFormConfigs` and were confirmed by inspecting the live
     * backend response (product entity carries `moduleFormConfigs[0].id === 2`).
     */
    postProductReview: build.mutation<
      boolean,
      {productId: number; rating: number; text: string}
    >({
      queryFn: async ({productId, rating, text}) => {
        try {
          // `review_text` is stored as a rich-text body. Verified against the
          // live API:
          //   - `value` MUST be an array of ITextValue entries (400 otherwise:
          //     "formData's marker 'review_text' value must be an array").
          //   - Each entry may contain only ONE of htmlValue/plainValue/mdValue
          //     (400 otherwise: "Only one of htmlValue, plainValue or mdValue
          //     can be provided") — approved reviews on the CMS use plainValue.
          const result = await api.FormData.postFormsData({
            formIdentifier: 'review_form',
            formModuleConfigId: 2,
            moduleEntityIdentifier: String(productId),
            status: 'sent',
            formData: [
              {marker: 'review_rating', type: 'integer', value: rating},
              {marker: 'review_text', type: 'text', value: [{plainValue: text}]},
            ],
          } as any);
          if (isError(result)) throw new Error(result?.message);
          return {data: true};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getProductReviews: build.query<ProductReview[], {productId: number}>({
      queryFn: async ({productId}) => {
        try {
          const result = await api.FormData.getFormsDataByMarker(
            'review_form',
            2,
            {
              entityIdentifier: productId,
              userIdentifier: '',
              status: ['approved'],
              dateFrom: '',
              dateTo: '',
            },
            1,
            'en_US',
            0,
            50,
          );

          if (isError(result)) {
            throw new Error(result?.message);
          }

          const items = (result as IFormsByMarkerDataEntity).items ?? [];
          const reviews = items
            .filter(item => item.parentId == null)
            .map<ProductReview>(item => ({
              id: item.id,
              author: item.userIdentifier?.trim() || 'Anonymous',
              date: item.time ? new Date(item.time).toLocaleDateString('en-US') : '',
              rating: readNumber(readFormField(item, 'review_rating')),
              text: readPlainText(readFormField(item, 'review_text')),
            }))
            .sort((a, b) => b.id - a.id);

          return {data: reviews};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getFilterByMarker: build.query<IContentFilter, {marker: string; langCode?: string}>({
      queryFn: async ({marker, langCode}) => {
        try {
          const result = await api.Filters.getFilterByMarker(marker, langCode);
          if (isError(result)) {
            throw new Error(result?.message);
          }
          return {data: result as IContentFilter};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getNestedPages: build.query<IPagesEntity[], {url: string}>({
      queryFn: async ({url}) => {
        try {
          const result = await api.Pages.getChildPagesByParentUrl(url);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IPagesEntity[]};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),
  }),
});
