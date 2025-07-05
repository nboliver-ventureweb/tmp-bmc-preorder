import { GraphqlQueryError } from '@shopify/shopify-api';
type ErrorJsonType = {
  error: string;
  status: number;
};

type ErrorResponseType = {
  asJson: () => ErrorJsonType;
  asResponse: () => Response;
};

const errorResponse = <T extends Error>(
  err: T,
  status = 500,
): ErrorResponseType => {
  const asJson = () => {
    if (err instanceof GraphqlQueryError) {
      return {
        error: err.message,
        body: err.body !== undefined ? err.body : {},
        status,
      };
    }

    return { error: 'Generic error', status };
  };

  const asResponse = () => Response.json(asJson(), { status });

  return {
    asJson,
    asResponse,
  };
};
