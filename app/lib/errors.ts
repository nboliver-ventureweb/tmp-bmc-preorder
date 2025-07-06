import {
  type CustomErrorClassType,
  type ValidationErrorType,
} from './constants';

type ErrorDetail = {
  type: ValidationErrorType;
  field: string;
  message: string;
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

export class ValidationError extends Error {
  name: CustomErrorClassType;
  details: ErrorDetail[];

  constructor(
    message: string,
    details: ErrorDetail[] = [],
    options?: { cause?: any },
  ) {
    super(message, options);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }

    this.name = 'VALIDATION_ERROR';
    this.details = details;
  }
}
