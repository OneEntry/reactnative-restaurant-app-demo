import type {IError} from 'oneentry/dist/base/utils';

export const isOneentryError = (r: unknown): r is IError =>
  !!r && typeof r === 'object' && 'statusCode' in (r as Record<string, unknown>);
