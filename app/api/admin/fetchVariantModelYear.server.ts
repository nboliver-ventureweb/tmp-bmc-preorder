import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import {
  type MetafieldOwnerType,
  type ProductVariant,
} from 'app/types/admin.types';
import { METAFIELD_FRAGMENT } from './fragments';
import {
  type ApiResponseStatus,
  METAFIELD_KEY_MODEL_YEAR,
  METAFIELD_NAMESPACE_CUSTOM,
  METAFIELD_OWNERTYPE_PRODUCT,
} from 'app/lib/constants';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import { NullDataError } from 'app/lib/errors';
import { type GetVariantModelYearQuery } from 'app/types/admin.generated';
import { checkMetafieldValue } from 'app/lib/utils';
import { type PreOrderRequestType } from 'app/lib/schemas';

type ModelYearQueryVariant = NonNullable<
  GetVariantModelYearQuery['productVariant']
>;
type ModelYearMetafieldValue = NonNullable<
  ModelYearQueryVariant['product']['modelYear']
>;
export type VariantModelYearProduct = {
  productId: ModelYearQueryVariant['product']['id'];
  modelYear: ModelYearMetafieldValue['value'];
};

export type VariantModelYearType = {
  status: ApiResponseStatus;
  variants: Record<ProductVariant['id'], VariantModelYearProduct>;
};

type VariantModelYearResponseType = VariantModelYearType | ApiErrorResponseType;

const PARENT_PRODUCT_METAFIELDS = /* GraphQL */ `
  #graphql
  query GetVariantModelYear(
    $variantId: ID!
    $namespaceCustom: String!
    $keyModelYear: String!
  ) {
    productVariant(id: $variantId) {
      product {
        id
        title
        modelYear: metafield(namespace: $namespaceCustom, key: $keyModelYear) {
          ...metafieldValue
        }
      }
    }
  }
  ${METAFIELD_FRAGMENT}
`;

export const fetchVariantModelYear = async (
  adminApi: AdminApiContextWithoutRest,
  variantId: ProductVariant['id'],
): Promise<VariantModelYearResponseType> => {
  try {
    const response = await adminApi.graphql(PARENT_PRODUCT_METAFIELDS, {
      variables: {
        variantId,
        namespaceCustom: METAFIELD_NAMESPACE_CUSTOM,
        keyModelYear: METAFIELD_KEY_MODEL_YEAR,
      },
    });

    const { data } = await response.json();
    if (
      !data?.productVariant?.product.modelYear ||
      !checkMetafieldValue(
        {
          namespace: METAFIELD_NAMESPACE_CUSTOM,
          key: METAFIELD_KEY_MODEL_YEAR,
          ownerType: METAFIELD_OWNERTYPE_PRODUCT as MetafieldOwnerType,
          cb: (value) => value !== undefined && value !== '',
        },
        data.productVariant.product.modelYear,
      )
    ) {
      return apiErrorResponse(
        new NullDataError(`No model year for variant ${variantId} was found.`),
        404,
      );
    }

    return {
      status: 'success',
      variants: {
        [variantId]: {
          productId: data.productVariant.product.id,
          modelYear: data.productVariant.product.modelYear.value,
        },
      },
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};

export const fetchModelYearByVariantIds = async (
  adminApi: AdminApiContextWithoutRest,
  variantIds: Array<ProductVariant['id']>,
): Promise<VariantModelYearResponseType> => {
  const dVariantIds = new Set<string>(variantIds);
  try {
    const response = await Promise.all(
      [...dVariantIds.values()].map((vId) =>
        fetchVariantModelYear(adminApi, vId),
      ),
    );
    const hasError = response.find((mError) => mError.status === 'failure');
    if (hasError) {
      return apiErrorResponse(
        new Error(`Failed to fetch multiple variants. ${variantIds.join(',')}`),
        404,
      );
    }

    const variants = response.reduce(
      (acc, next) => {
        const sVariant = (next as VariantModelYearType).variants;
        for (const rProp in sVariant) {
          acc[rProp] = sVariant[rProp];
        }

        return acc;
      },
      {} as VariantModelYearType['variants'],
    );

    return {
      status: 'success',
      variants,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};

export const getModelYearFromRequest = (
  adminApi: AdminApiContextWithoutRest,
  request: PreOrderRequestType,
): Promise<VariantModelYearResponseType> => {
  const variantIds = request.reduce((acc, next) => {
    const variants = next.items.map(({ variantId }) => variantId);
    acc = [...acc, ...variants];

    return acc;
  }, [] as string[]);

  return fetchModelYearByVariantIds(adminApi, variantIds);
};
