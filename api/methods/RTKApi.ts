import {createApi, fakeBaseQuery} from '@reduxjs/toolkit/query/react';
import {IBlockEntity} from 'oneentry/dist/blocks/blocksInterfaces';
import {api} from '@/api/api';
import {IAttributes, IError} from 'oneentry/dist/base/utils';
import {IMenusEntity} from 'oneentry/dist/menus/menusInterfaces';
import {
  IFilterParams,
  IProductEntity,
  IProductsEntity,
  IProductsQuery,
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
import getSearchParams from '@/api/utils/getSearchParams';
import {Alert} from 'react-native';
import {isError} from '../utils/isError';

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

          return {data: result};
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
          const body = getSearchParams({search, filters});

          let result: IError | IProductsResponse;

          if (pageUrl) {
            result = await api.Products.getProductsByPageUrl(
              pageUrl,
              body,
              undefined,
              {
                offset,
                limit,
                sortOrder,
                sortKey,
                statusMarker: available ? 'in_stock' : undefined,
              },
            );
          } else {
            result = await api.Products.getProducts(body, 'en_US', {
              sortOrder: sortOrder,
              sortKey: sortKey,
              offset,
              limit,
              statusMarker: available ? 'in_stock' : undefined,
            });
          }

          if (isError(result)) {
            throw new Error(result?.message);
          }

          const products = (result as IProductsResponse)?.items?.filter(res => {
            return res.isVisible;
          });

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

          return {data: result};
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
      IProductEntity[],
      {pageUrl: string; filters?: IFilterParams[]; query?: IProductsQuery}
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

    getProductById: build.query<IProductEntity, {id: number}>({
      queryFn: async ({id}) => {
        try {
          const result = await api.Products.getProductById(id);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IProductEntity};
        } catch (e: any) {
          return {error: e.message};
        }
      },
    }),

    getProductsByIds: build.query<IProductEntity[], {ids: number[]}>({
      queryFn: async ({ids}) => {
        try {
          // @ts-ignore
          const result = await api.Products.getProductsByIds(ids);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IProductEntity[]};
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

    getPaymentSessionById: build.query<ISessionEntity, {id?: number | string}>({
      queryFn: async ({id}) => {
        try {
          // @ts-ignore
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
          Alert.alert(e?.message?.toString());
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
          return {data: (result as IAttributesSetsEntity[]) || {}};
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
