import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import webpConversion from './vite-plugin-webp-conversion';
import swPrecache from './vite-plugin-sw-precache';
import { vitePrerenderPlugin } from 'vite-prerender-plugin';

// Catch a masked/placeholder API base at build time. The runtime resolver in
// `src/core/services/apiBase.ts` falls back safely, but the deploy should be
// fixed so absolute URLs (OAuth, uploads) also point at the real backend.
const configuredApiBase = String(process.env.VITE_API_BASE_URL || '').trim();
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
    // public/icons holds the PWA manifest icons and public/favicon.png is the
    // site's only favicon — all must stay PNG (no WebP twin).
    webpConversion({ exclude: ['public/icons', 'public/favicon.png'] }),
    swPrecache(),
    vitePrerenderPlugin({
      renderTarget: '#root',
      additionalPrerenderRoutes: [
        '/',
        '/hpb',
        '/qose',
        '/learn',
        '/simulations',
        '/simulations/terminal',
        '/simulations/network-visualizer',
        '/tools',
        '/about',
        '/contact',
        '/services',
        '/services/basic-web-application-pentest',
        '/services/standard-web-application-pentest',
        '/services/employee-cybersecurity-bootcamp',
        '/blogs',
        '/zero-day-market',
        '/quiteroot',
        '/anansi',
        '/toha3ee',
        '/jabari',
        '/aksum',
        '/sekhmet',
        '/mansa',
        '/shaka',
        '/nzinga',
        '/qyvora-common',
        '/amanirenas',
        '/sundiata',
        '/timbuktu',
        '/kush',
        '/imhotep',
        '/cp',
        '/team',
        '/leaderboard',
        '/leaderboard/all',
        '/faq',
        '/resources',
        '/changelog',
        '/credentials',
        '/status',
        '/sitemap',
        '/terms',
        '/privacy',
        '/cookies',
        '/security',
        '/refund-policy',
        '/accessibility',
        '/acceptable-use',
        '/blogs/hpb-2026-cohort-case-study',
        '/blogs/hacker-protocol-bootcamp',
        '/blogs/anansi-cli',
        '/blogs/africa-cybersecurity-ecosystem',
        '/blogs/attackers-discover-companies',
        '/blogs/africa-needs-cybersecurity-professionals',
        '/blogs/mapping-attack-surfaces',
        '/blogs/future-cybersecurity-africa',
      ],
    }),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  build: {
    // Raise the warning threshold — some data-heavy chunks are intentionally large
    chunkSizeWarningLimit: 1600,

    rollupOptions: {
      output: {
        // Manual chunk splitting — keeps the initial bundle small
        manualChunks(id) {
          // Three.js in its own chunk — only loaded when HackerGlobe mounts
          if (id.includes('node_modules/three')) return 'three';

          // Animation library
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion';

          // GSAP — scroll/timeline animations
          if (id.includes('node_modules/gsap')) return 'gsap';

          // React core
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react';

          // Router
          if (id.includes('node_modules/react-router')) return 'router';

          // Radix UI
          if (id.includes('node_modules/@radix-ui')) return 'radix';

          // Axios
          if (id.includes('node_modules/axios')) return 'axios';

          // Recharts (pulls in redux, d3) — lazy-loaded by SkillRadarChart
          if (id.includes('node_modules/recharts') || id.includes('node_modules/@reduxjs') || id.includes('node_modules/d3')) return 'recharts';

          // Lucide icons — large icon set
          if (id.includes('node_modules/lucide-react')) return 'lucide';
        },
      },
    },

    // Minify with esbuild (default, fastest)
    minify: 'esbuild',

    // Generate source maps only in CI/staging — skip in prod for smaller output
    sourcemap: 'hidden',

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
