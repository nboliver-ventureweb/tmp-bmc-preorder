import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import shopify from 'vite-plugin-shopify';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    shopify({
      sourceCodeDir: 'src',
      additionalEntrypoints: ['src/main.tsx'],
    }),
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'dist__[name]-[hash].js',
        chunkFileNames: 'dist__[name]-[hash].js',
        assetFileNames: 'dist__[name]-[hash].[ext]',
      },
    },
  },
  server: {
    cors: {
      origin: [
        /^https?:\/\/(?:(?:[^:]+\.)?localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/,
        /\.myshopify\.com$/,
      ],
    },
  },
});
