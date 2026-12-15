import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

const catalogOverride = process.env.VITE_REMOTE_CATALOG_URL || '';
const analyticsOverride = process.env.VITE_REMOTE_ANALYTICS_URL || '';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    federation({
      name: 'hostShell',
      remotes: {
        remoteCatalog: {
          external: catalogOverride
            ? `Promise.resolve(${JSON.stringify(catalogOverride)})`
            : `Promise.resolve(new URL('./remotes/catalog/assets/remoteEntry.js', window.location.href).href)`,
          externalType: 'promise',
          from: 'vite',
        },
        remoteAnalytics: {
          external: analyticsOverride
            ? `Promise.resolve(${JSON.stringify(analyticsOverride)})`
            : `Promise.resolve(new URL('./remotes/analytics/assets/remoteEntry.js', window.location.href).href)`,
          externalType: 'promise',
          from: 'vite',
        },
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  server: {
    port: 5000,
  },
  preview: {
    port: 5000,
  },
});
