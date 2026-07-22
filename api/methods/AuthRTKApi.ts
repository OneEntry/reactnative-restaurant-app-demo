import {RTKApi} from '@/api/methods/RTKApi';
import {
  IAuthEntity,
  IAuthPostBody,
  IAuthProvidersEntity,
  ISignUpData,
  ISignUpEntity,
} from 'oneentry/dist/auth-provider/authProvidersInterfaces';
import {api, storage} from '@/api/api';
import {isError} from '../utils/isError';

export const AuthRTKApi = RTKApi.injectEndpoints({
  endpoints: builder => ({
    signIn: builder.mutation<
      IAuthEntity,
      {method: string; body: IAuthPostBody}
    >({
      queryFn: async ({method, body}) => {
        try {
          const result = await api.AuthProvider.auth(method, body);

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as IAuthEntity};
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:23) e', e);
          return {error: e.message};
        }
      },
    }),

    signUp: builder.mutation<ISignUpEntity, {data: ISignUpData}>({
      queryFn: async ({data}) => {
        try {
          const result = await api.AuthProvider.signUp('email', data, 'en_US');

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as ISignUpEntity};
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:28) e', e);
          return {error: e.message};
        }
      },
    }),

    logOut: builder.mutation<boolean, void>({
      queryFn: async () => {
        try {
          const refresh = storage.getString('refresh');

          const result = await api.AuthProvider.logout('email', refresh || '');

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: result as boolean};
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:28) e', e);
          return {error: e.message};
        }
      },
    }),

    getAuthProviders: builder.query<IAuthProvidersEntity[], {}>({
      queryFn: async ({}) => {
        try {
          const result = await api.AuthProvider.getAuthProviders();

          if (isError(result)) {
            throw new Error(result?.message);
          }
          return {data: (result as IAuthProvidersEntity[]) || []};
        } catch (e: any) {
          console.error(e);
          return {error: e.message};
        }
      },
    }),

    generateOTP: builder.mutation<
      boolean,
      {marker: string; identifier: string; event: string}
    >({
      queryFn: async ({marker, event, identifier}) => {
        try {
          const result = await api.AuthProvider.generateCode(
            marker,
            identifier,
            event,
          );

          if (isError(result)) {
            // Preserve OE's full error envelope (status/message/attributeErrors)
            // so the UI can surface a real diagnosis instead of the generic
            // "Failed to send code" fallback — the most common cause is an
            // event marker that isn't configured in OE admin → Events, which
            // OE reports here rather than silently failing.
            const err = result as unknown as {
              statusCode?: number; message?: string;
            };
            throw Object.assign(new Error(err?.message || 'OE returned an error envelope'), {
              statusCode: err?.statusCode,
              raw: result,
            });
          }

          return {data: true};
        } catch (e: any) {
          console.warn('generateOTP failed', e);
          return {
            error: {
              // Shape matches what OTPInput.tsx already inspects (top-level
              // `message` plus a nested `data.message`), so both readers hit
              // the actual OE message instead of falling to the "Failed to
              // send code" static.
              message: e?.message ?? String(e ?? 'Failed to send code'),
              data: {
                message: e?.message ?? String(e ?? 'Failed to send code'),
                statusCode: e?.statusCode,
              },
            },
          };
        }
      },
    }),

    activateMe: builder.mutation<
      boolean,
      {marker: string; identifier: string; code: string}
    >({
      queryFn: async ({marker, code, identifier}) => {
        try {
          const result = await api.AuthProvider.activateUser(
            marker,
            identifier,
            code,
          );

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: true};
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:28) e', e);
          return {error: e.message};
        }
      },
    }),

    resetPassword: builder.mutation<
      boolean,
      {marker: string; identifier: string; code: string; password: string}
    >({
      queryFn: async ({marker, code, identifier, password}) => {
        try {
          const result = await api.AuthProvider.changePassword(
            marker,
            identifier,
            'otp',
            1,
            code,
            password,
            password,
          );

          if (isError(result)) {
            throw new Error(result?.message);
          }

          return {data: true};
        } catch (e: any) {
          console.warn('=>(RTKApi.ts:96) e', e);
          return {error: e.message};
        }
      },
    }),
  }),
  overrideExisting: false,
});
