import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts')) return 'vendor-recharts';
            if (id.includes('d3-') || id.includes('lodash')) return 'vendor-d3';
            if (id.includes('dexie') || id.includes('zustand') || id.includes('zod')) {
              return 'vendor-offline';
            }
            if (
              id.includes('react') ||
              id.includes('@tanstack') ||
              id.includes('@radix-ui')
            ) {
              return 'vendor-react';
            }
          }
          return undefined;
        },
      },
    },
  },
});
