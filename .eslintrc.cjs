/** @type {import('@types/eslint').Linter.BaseConfig} */
module.exports = {
  root: true,
  extends: [
    '@remix-run/eslint-config',
    '@remix-run/eslint-config/node',
    '@remix-run/eslint-config/jest-testing-library',
    'prettier',
    'plugin:@tanstack/query/recommended',
  ],
  plugins: ['react-refresh'],
  globals: {
    shopify: 'readonly',
  },
  rules: {
    'react-refresh/only-export-components': [
      'error',
      {
        allowExportNames: [
          'meta',
          'links',
          'headers',
          'loader',
          'action',
          'handle',
          'shouldRevalidate',
        ],
      },
    ],
  },
};
