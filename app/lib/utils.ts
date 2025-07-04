/**
 * Extracts the ID from a Global ID (GID)
 */
export const getIdFromGID = (gid: string) => gid.split('/').pop();
/**
 * Converts a plain ID to a Global ID (GID)
 */
export const getGIDFromId = (id: string, resource: string) =>
  id.startsWith('gid://') ? id : `gid://shopify/${resource}/${id}`;
