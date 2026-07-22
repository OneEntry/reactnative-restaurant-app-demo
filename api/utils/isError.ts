import {IError} from 'oneentry/dist/base/utils';

export function isError<T>(data: T | IError | boolean | void): data is IError {
    if (!data || typeof data !== 'object') {
        return false;
    }
    if ('statusCode' in data && (data as IError).statusCode >= 400 && 'message' in data) {
        return true;
    }

    return false;
}