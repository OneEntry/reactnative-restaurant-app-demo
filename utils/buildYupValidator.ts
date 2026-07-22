import * as yup from 'yup';

export type ValidatorSpec = {
  requiredValidator?: {customErrorText?: string; strict?: boolean};
  emailInspectionValidator?: {customErrorText?: string} | boolean;
  stringInspectionValidator?: {
    customErrorText?: string;
    stringMin?: string | number;
    stringMax?: string | number;
    stringLength?: string | number;
  };
  checkForNumberValidator?: {
    customErrorText?: string;
    minValue?: number;
    maxValue?: number;
    integerOnly?: boolean;
  };
  comparisonValidator?: {
    customErrorText?: string;
    operator?: string;
    compareAttribute?: string;
  };
};

// CMS may emit numeric field types (integer/float/number) or the generic
// "number" alias — treat them all as numbers on the client so validators apply.
const NUMBER_TYPES = new Set(['integer', 'float', 'number']);

export function buildYupValidator(
  type: string,
  validators: ValidatorSpec = {},
): yup.AnySchema {
  let schema: yup.AnySchema;

  if (NUMBER_TYPES.has(type)) {
    schema = yup.number().transform((v, orig) => (orig === '' || orig == null ? undefined : v));
  } else if (type === 'boolean') {
    schema = yup.boolean();
  } else {
    schema = yup.string();
  }

  const {
    requiredValidator,
    emailInspectionValidator,
    stringInspectionValidator,
    checkForNumberValidator,
    comparisonValidator,
  } = validators;

  if (requiredValidator) {
    schema = schema.required(requiredValidator.customErrorText || 'Required');
  }

  if (emailInspectionValidator) {
    const msg = typeof emailInspectionValidator === 'object'
      ? emailInspectionValidator.customErrorText
      : undefined;
    schema = (schema as yup.StringSchema).email(msg || 'Invalid email');
  }

  if (comparisonValidator) {
    const {compareAttribute, customErrorText} = comparisonValidator;
    schema = (schema as yup.StringSchema).oneOf(
      [yup.ref(compareAttribute || '')],
      customErrorText || 'Passwords do not match',
    );
  }

  if (stringInspectionValidator) {
    const {stringMin, stringMax, stringLength, customErrorText} = stringInspectionValidator;
    const err = customErrorText ?? 'Invalid length';

    const len = stringLength != null ? Number(stringLength) : 0;
    const min = stringMin != null ? Number(stringMin) : 0;
    const max = stringMax != null ? Number(stringMax) : 0;

    // CMS uses 0 as "not set" for these bounds — skip so a stray zero doesn't
    // become a real constraint (see e.g. `contact_message` in the CMS dump).
    if (len > 0) {
      schema = (schema as yup.StringSchema).length(len, err);
    } else {
      if (min > 0) schema = (schema as yup.StringSchema).min(min, err);
      if (max > 0) schema = (schema as yup.StringSchema).max(max, err);
    }
  }

  if (checkForNumberValidator && NUMBER_TYPES.has(type)) {
    const {minValue, maxValue, integerOnly, customErrorText} = checkForNumberValidator;
    const err = customErrorText ?? 'Invalid number';
    if (integerOnly) {
      schema = (schema as yup.NumberSchema).integer(err);
    }
    // Same "0 means unset" convention as the string validator above.
    if (typeof minValue === 'number' && minValue > 0) {
      schema = (schema as yup.NumberSchema).min(minValue, err);
    }
    if (typeof maxValue === 'number' && maxValue > 0) {
      schema = (schema as yup.NumberSchema).max(maxValue, err);
    }
  }

  return schema;
}
