import fs from 'fs';
import { LATEST_API_VERSION } from '@shopify/shopify-api';
import { shopifyApiProject, ApiType } from '@shopify/api-codegen-preset';
import type { IGraphQLConfig } from 'graphql-config';

/**
 * @see https://github.com/Shopify/shopify-app-js/issues/1058 (adding multiple projects)
 */
function getConfig() {
  const config: IGraphQLConfig = {
    projects: {
      default: shopifyApiProject({
        apiType: ApiType.Admin,
        apiVersion: LATEST_API_VERSION,
        documents: [
          './app/api/admin/**/*.{js,ts,jsx,tsx}',
          './app/api/admin/.server/**/*.{js,ts,jsx,tsx}',
        ],
        outputDir: './app/types',
      }),
      storefront: shopifyApiProject({
        apiType: ApiType.Storefront,
        apiVersion: LATEST_API_VERSION,
        documents: [
          './app/api/storefront/**/*.{js,ts,jsx,tsx}',
          './app/api/storefront/.server/**/*.{js,ts,jsx,tsx}',
        ],
        outputDir: './app/types',
      }),
    },
  };

  let extensions: string[] = [];
  try {
    extensions = fs.readdirSync('./extensions');
  } catch {
    // ignore if no extensions
  }

  for (const entry of extensions) {
    const extensionPath = `./extensions/${entry}`;
    const schema = `${extensionPath}/schema.graphql`;
    if (!fs.existsSync(schema)) {
      continue;
    }
    config.projects[entry] = {
      schema,
      documents: [`${extensionPath}/**/*.graphql`],
    };
  }

  return config;
}

const config = getConfig();

export default config;
