import {
  type CustomErrorClassType,
  type ValidationErrorType,
} from './constants';

type ErrorDetail = {
  type: ValidationErrorType;
  field: string;
  message: string;
};

class CustomErrorBase extends Error {
  constructor({
    name,
    message,
    cause,
  }: {
    name: CustomErrorClassType;
    message: string;
    cause?: any;
  }) {
    super(message, { cause });
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, CustomErrorBase);
    }

    this.name = name;
  }
}

export class NullDataError extends CustomErrorBase {
  constructor(message: string, options?: { cause?: any }) {
    super({ name: 'NULL_DATA_ERROR', message, ...options });
  }
}

export class ValidationError extends CustomErrorBase {
  details: ErrorDetail[];

  constructor(
    message: string,
    details: ErrorDetail[] = [],
    options?: { cause?: any },
  ) {
    super({ name: 'VALIDATION_ERROR', message, ...options });

    this.details = details;
  }
}
