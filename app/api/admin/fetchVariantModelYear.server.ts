import { type AdminApiContextWithoutRest } from 'node_modules/@shopify/shopify-app-remix/dist/ts/server/clients';
import { type ProductVariant } from 'app/types/admin.types';
import { METAFIELD_FRAGMENT } from './fragments';
import {
  type ApiResponseStatus,
  METAFIELD_KEY_MODEL_YEAR,
  METAFIELD_NAMESPACE_CUSTOM,
} from 'app/lib/constants';
import {
  apiErrorResponse,
  type ApiErrorResponseType,
} from 'app/lib/httpUtils.server';
import { NullDataError } from 'app/lib/errors';
import { type GetVariantModelYearQuery } from 'app/types/admin.generated';

type ModelYearQueryVariant = NonNullable<
  GetVariantModelYearQuery['productVariant']
>;
type ModelYearMetafieldValue = NonNullable<
  ModelYearQueryVariant['product']['modelYear']
>;
type VariantModelYearProduct = {
  variantId: ProductVariant['id'];
  productId: ModelYearQueryVariant['product']['id'];
  modelYear: ModelYearMetafieldValue['value'];
};

type VariantModelYearType = {
  status: ApiResponseStatus;
  product: VariantModelYearProduct;
};

type ModelYearVariantsType = {
  status: ApiResponseStatus;
  products: Array<VariantModelYearProduct>;
};

type VariantModelYearResponse = VariantModelYearType | ApiErrorResponseType;

type ModelYearVariantsResponse = ModelYearVariantsType | ApiErrorResponseType;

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
): Promise<VariantModelYearResponse> => {
  try {
    const response = await adminApi.graphql(PARENT_PRODUCT_METAFIELDS, {
      variables: {
        variantId,
        namespaceCustom: METAFIELD_NAMESPACE_CUSTOM,
        keyModelYear: METAFIELD_KEY_MODEL_YEAR,
      },
    });

    const { data } = await response.json();
    if (!data?.productVariant?.product.modelYear?.value) {
      return apiErrorResponse(
        new NullDataError(`No model year for variant ${variantId} was found.`),
        404,
      );
    }

    return {
      status: 'success',
      product: {
        variantId,
        productId: data.productVariant.product.id,
        modelYear: data.productVariant.product.modelYear.value,
      },
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};

export const fetchModelYearByVariantIds = async (
  adminApi: AdminApiContextWithoutRest,
  variantIds: Array<ProductVariant['id']>,
): Promise<ModelYearVariantsResponse> => {
  try {
    const response = await Promise.all(
      variantIds.map((vId) => fetchVariantModelYear(adminApi, vId)),
    );
    const hasError = response.find((mError) => mError.status === 'failure');
    if (hasError) {
      return apiErrorResponse(
        new Error(`Failed to fetch multiple variants. ${variantIds.join(',')}`),
        404,
      );
    }

    const products = response.map(
      (vItem) => (vItem as VariantModelYearType).product,
    );

    return {
      status: 'success',
      products,
    };
  } catch (err) {
    return apiErrorResponse(err as Error, 400);
  }
};
