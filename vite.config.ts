import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import svgr from 'vite-plugin-svgr';
import { defineConfig } from 'vitest/config';

const vendorChunks: Record<string, string[]> = {
  capacitor: ['@capacitor/'],
  ionic: ['@ionic/', 'ionicons'],
  lottie: ['lottie-react', 'lottie-web'],
  maps: ['@2gis/mapgl'],
  react: ['react', 'react-dom', 'react-router', 'react-router-dom'],
};

const getVendorChunk = (id: string) => {
  if (!id.includes('node_modules')) {
    return undefined;
  }

  return Object.entries(vendorChunks).find(([, packages]) =>
    packages.some((packageName) => id.includes(`/node_modules/${packageName}`)),
  )?.[0];
};

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 700,
    cssMinify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: getVendorChunk,
      },
    },
  },
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        jsx: true,
      },
      include: '**/*.svg?react',
    }),
    legacy(),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @use "@/shared/styles/_functions.scss" as *;
        `,
        quietDeps: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    passWithNoTests: true,
    exclude: ['backend/**', 'node_modules/**', 'dist/**', 'ios/**'],
  },
});
