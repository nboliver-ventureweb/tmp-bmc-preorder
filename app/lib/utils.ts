import { type Metafield, type MetafieldOwnerType } from 'app/types/admin.types';

/**
 * Extracts the ID from a Global ID (GID)
 */
export const getIdFromGID = (gid: string) => gid.split('/').pop();
/**
 * Converts a plain ID to a Global ID (GID)
 */
export const getGIDFromId = (id: string, resource: string) =>
  id.startsWith('gid://') ? id : `gid://shopify/${resource}/${id}`;

export const checkMetafieldValue = (
  config: {
    namespace: string;
    key: string;
    ownerType: MetafieldOwnerType;
    cb: (param: Metafield['value']) => boolean;
  },
  metaField: Pick<Metafield, 'namespace' | 'key' | 'ownerType' | 'value'>,
): boolean => {
  return (
    metaField.namespace === config.namespace &&
    metaField.key === config.key &&
    metaField.ownerType === config.ownerType &&
    config.cb(metaField.value)
  );
};
