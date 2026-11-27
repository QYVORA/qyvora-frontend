import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import webpConversion from './vite-plugin-webp-conversion';
import swPrecache from './vite-plugin-sw-precache';
import { vitePrerenderPlugin } from 'vite-prerender-plugin';
import { PATHS } from './src/shared/config/indexableRoutes';

// Catch a masked/placeholder API base at build time. The runtime resolver in
// `src/core/services/apiBase.ts` falls back safely, but the deploy should be
// fixed so absolute URLs (OAuth, uploads) also point at the real backend.
const configuredApiBase = String(process.env.VITE_API_BASE_URL || '').trim();
const enableSourceMaps = process.env.VITE_ENABLE_SOURCEMAPS === 'true';
if (configuredApiBase && /[*\u2022\s]/.test(configuredApiBase)) {
  console.warn(
    `\n[api] Invalid VITE_API_BASE_URL "${configuredApiBase}" — expected "/api" or an absolute ` +
      'https URL such as https://api.qyvora.org/api. The app will fall back at runtime; fix the ' +
      'deploy environment variable.\n',
  );
}

export default defineConfig(() => ({
  plugins: [
    react(),
    tailwindcss(),
    // public/icons holds the PWA manifest icons, public/favicon.png is the
    // site's only favicon, and badge originals are imported directly — none need a WebP twin.
    webpConversion({ exclude: ['public/icons', 'public/favicon.png', 'src/assets/badges'] }),
    swPrecache(),
    vitePrerenderPlugin({
      renderTarget: '#root',
      additionalPrerenderRoutes: [...PATHS],
    }),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  build: {
    // Raise the warning threshold — some data-heavy chunks are intentionally large
    chunkSizeWarningLimit: 1800,

    rollupOptions: {
      onwarn(warning, defaultHandler) {
        const message = String(warning.message ?? '');
        if (
          /annotation that Rollup cannot interpret/.test(message) &&
          /node_modules[\\/]zod[\\/]v4[\\/]core[\\/](?:regexes|util)\.js/.test(message)
        ) {
          return;
        }
        defaultHandler(warning);
      },
      output: {
        // Manual chunk splitting — keeps the initial bundle small
        manualChunks(id) {
          // Animation library
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion';

          // React core
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react';

          // Router
          if (id.includes('node_modules/react-router')) return 'router';

          // Radix UI
          if (id.includes('node_modules/@radix-ui')) return 'radix';

          // Axios
          if (id.includes('node_modules/axios')) return 'axios';

          // Lucide icons — large icon set
          if (id.includes('node_modules/lucide-react')) return 'lucide';

          if (id.includes('node_modules/zod')) return 'zod';
          if (id.includes('node_modules/react-helmet-async')) return 'react-helmet-async';
          if (id.includes('node_modules/tailwind-merge')) return 'tailwind-merge';
          if (id.includes('node_modules/clsx')) return 'clsx';
        },
      },
    },

    // Minify with esbuild (default, fastest)
    minify: 'esbuild',

    sourcemap: enableSourceMaps ? 'hidden' : false,

    // Target modern browsers — smaller output, no legacy polyfills
    target: 'es2020',
  },

  server: {
    port: 5173,
    host: process.env.VITE_DEV_HOST || '127.0.0.1',
    hmr: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
}));
