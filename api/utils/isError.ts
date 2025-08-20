import {IError} from 'oneentry/dist/base/utils';

export function isError<T extends object>(data: T | IError): data is IError {
    if ('statusCode' in data && data.statusCode >= 400 && 'message' in data) {
        return true;
    }

    return false;
}