import { GraphqlQueryError } from '@shopify/shopify-api';
import { type ApiResponseStatus } from './constants';
import { NullDataError, ValidationError } from './errors';

type ErrorJsonType = {
  error: string;
  status: number;
};

type ErrorResponseType = {
  asJson: () => ErrorJsonType;
  asResponse: () => Response;
};

export type ApiErrorResponseType = ErrorResponseType & {
  status: ApiResponseStatus;
};

export const errorResponse = <T extends Error>(
  err: T,
  status = 500,
): ErrorResponseType => {
  const asJson = () => {
    if (err instanceof GraphqlQueryError) {
      return {
        error: err.message,
        body: err.body?.errors?.graphQLErrors || {},
        status,
      };
    }

    if (err instanceof NullDataError) {
      return {
        error: err.message,
        name: err.name,
        status,
      };
    }

    if (err instanceof ValidationError) {
      return {
        error: err.message,
        name: err.name,
        details: err.details,
        status,
      };
    }

    return { error: err.message, status };
  };

  const asResponse = () => Response.json(asJson(), { status });

  return {
    asJson,
    asResponse,
  };
};

export const apiErrorResponse = <T extends Error>(
  err: T,
  status = 500,
): ApiErrorResponseType => ({
  status: 'failure',
  ...errorResponse(err, status),
});
