import {
  type DraftOrderLoaderQueryParamsType,
  DRAFT_ORDER_LOADER_QUERY_PARAM_KEYS,
} from './constants';

export const getDraftOrderQueryParams = (request: Request) => {
  const url = new URL(request.url);

  return [...url.searchParams.keys()].reduce(
    (acc, next) => {
      if (
        !DRAFT_ORDER_LOADER_QUERY_PARAM_KEYS.includes(
          next as DraftOrderLoaderQueryParamsType,
        )
      ) {
        return acc;
      }

      acc[next as DraftOrderLoaderQueryParamsType] = url.searchParams.get(next);

      return acc;
    },
    {} as Record<DraftOrderLoaderQueryParamsType, any>,
  );
};
