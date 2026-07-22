import {useMemo} from 'react';
import * as yup from 'yup';
import {IAttributes} from 'oneentry/dist/base/utils';
import {buildYupValidator} from '@/utils/buildYupValidator';

function stripPrefix(key: string): string {
  return key.replace(/^[^.]*?_/, '');
}

export function useFormConfig<T extends string = string>(
  inputsConfig: IAttributes[] = [],
): {
  fields: Record<T, {type: string} & Record<string, any>>;
  initialValues: Record<T, any>;
  validationSchema: yup.ObjectSchema<Record<T, any>>;
} {
  return useMemo(() => {
    const initialValues = {} as Record<T, any>;
    const validationShape = {} as Record<T, yup.AnySchema>;
    const fields = {} as Record<T, {type: string; label?: string; placeholder?: string; [key: string]: any}>;

    for (const input of inputsConfig) {
      const {marker, type, additionalFields, validators} = input;

      // The SDK normalises `additionalFields` to `Record<marker, { type, value }>` — the marker
      // lives in the key, the value in `.value`. The legacy array shape kept the marker inside
      // each item, so support both to stay compatible if the SDK ever changes.
      const additionalEntries: Array<[string, unknown]> = Array.isArray(additionalFields)
        ? (additionalFields as Array<{marker: string; value: unknown}>).map(f => [f.marker, f.value])
        : Object.entries((additionalFields ?? {}) as Record<string, {value?: unknown}>).map(
            ([key, field]) => [key, field?.value],
          );

      const meta = additionalEntries.reduce((acc: Record<string, unknown>, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {} as Record<string, unknown>);

      switch (input.type) {
        case 'timeInterval': {
          // A CMS timeInterval always splits into two client-side inputs — a
          // date part and a time part — regardless of what `additionalFields`
          // supplies. Meta just decorates each half with title/icon/etc.
          const dateKey = `${marker}_date` as T;
          const timeKey = `${marker}_time` as T;

          const metaDate = Object.fromEntries(
            Object.entries(meta)
              .filter(([key]) => key.toLowerCase().includes('date'))
              .map(([key, value]) => [stripPrefix(key), value]),
          );
          const metaTime = Object.fromEntries(
            Object.entries(meta)
              .filter(([key]) => key.toLowerCase().includes('time'))
              .map(([key, value]) => [stripPrefix(key), value]),
          );

          initialValues[dateKey] = '';
          validationShape[dateKey] = buildYupValidator('date', validators);
          fields[dateKey] = {type: 'date', ...metaDate};

          initialValues[timeKey] = '';
          validationShape[timeKey] = buildYupValidator('time', validators);
          fields[timeKey] = {type: 'time', ...metaTime};

          break;
        }
        default:
          initialValues[marker as T] = '';
          validationShape[marker as T] = buildYupValidator(type, validators);
          fields[marker as T] = {type, ...meta};
          break;
      }
    }

    const validationSchema = yup.object().shape(validationShape) as yup.ObjectSchema<Record<T, any>>;
    return {fields, initialValues, validationSchema};
  }, [inputsConfig]);
}
