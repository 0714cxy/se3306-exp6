import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    federation({
      name: 'remoteAnalytics',
      filename: 'remoteEntry.js',
      exposes: {
        './AnalyticsPanel': './src/AnalyticsPanel.tsx',
      },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: {
    assetsDir: '',
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  server: {
    port: 5002,
    cors: true,
  },
  preview: {
    port: 5002,
    cors: true,
  },
});
