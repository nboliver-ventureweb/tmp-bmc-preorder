import { type CustomErrorClassType } from './constants';
import { type UserError } from 'app/types/admin.types';

type ErrorDetail<T> = {
  key: T;
  message: T;
};

export type ErrorMessageType = () => string;

export const getKeyValueErrorFromUserErrors = (
  ctxMsg: ErrorMessageType,
  userErrors: Array<Pick<UserError, 'field' | 'message'>>,
): KeyValueError<string> => {
  const errorDetails = userErrors.map((eItem) => ({
    key: eItem.field?.join('.') || '',
    message: eItem.message,
  }));

  return new KeyValueError<string>(ctxMsg(), errorDetails);
};

export class NullDataError extends Error {
  name: CustomErrorClassType;

  constructor(message: string, options?: { cause?: any }) {
    super(message, options);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, NullDataError);
    }

    this.name = 'NULL_DATA_ERROR';
  }
}

export class KeyValueError<T> extends Error {
  name: CustomErrorClassType;
  details: ErrorDetail<T>[];

  constructor(
    message: string,
    details: ErrorDetail<T>[] = [],
    options?: { cause?: any },
  ) {
    super(message, options);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, KeyValueError);
    }

    this.name = 'KEY_VALUE_ERROR';
    this.details = details;
  }
}
