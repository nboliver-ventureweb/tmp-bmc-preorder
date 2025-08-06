import * as z from 'zod/v4';

export const LABEL_PREORDER = 'Preorder';
export const METAFIELD_OWNERTYPE_CUSTOMER = 'CUSTOMER';
export const METAFIELD_OWNERTYPE_COMPANY = 'COMPANY';
export const METAFIELD_OWNERTYPE_PRODUCT = 'PRODUCT';
export const METAFIELD_NAMESPACE_CUSTOM = 'custom';
export const METAFIELD_KEY_CONTACTID = 'contactid';
export const METAFIELD_KEY_PREORDER_PRIORITY = 'preorder_priority_position';
export const METAFIELD_KEY_MODEL_YEAR = 'model_year';

const API_RESPONSE_STATUS = ['success', 'failure'] as const;
const ApiResponseSchema = z.enum(API_RESPONSE_STATUS);

const CUSTOM_ERROR_CLASS_NAMES = [
  'NULL_DATA_ERROR',
  'KEY_VALUE_ERROR',
] as const;
const CustomErrorClassSchema = z.enum(CUSTOM_ERROR_CLASS_NAMES);

const VALIDATION_ERROR_TYPES = ['required'] as const;
const ValidationErrorSchema = z.enum(VALIDATION_ERROR_TYPES);

const DRAFT_ORDER_ACTION = [
  'CREATE_DRAFT_ORDER',
  'UPDATE_DRAFT_ORDER',
] as const;
const DraftOrderActionSchema = z.enum(DRAFT_ORDER_ACTION);

export const DRAFT_ORDER_LOADER_QUERY_PARAM_KEYS = [
  'product_model_year',
  'window_labels',
] as const;
const DraftOrderLoaderQueryParamsSchema = z.enum(DRAFT_ORDER_LOADER_QUERY_PARAM_KEYS);

export type ApiResponseStatus = z.infer<typeof ApiResponseSchema>;
export type ValidationErrorType = z.infer<typeof ValidationErrorSchema>;
export type CustomErrorClassType = z.infer<typeof CustomErrorClassSchema>;
export type DraftOrderActionType = z.infer<typeof DraftOrderActionSchema>;
export type DraftOrderLoaderQueryParamsType = z.infer<
  typeof DraftOrderLoaderQueryParamsSchema
>;
