import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// @sabaki/sgf loads Node modules on import that the browser does not need
const empty = fileURLToPath(new URL('./src/shims/empty.cjs', import.meta.url));

export default defineConfig({
  base: '/go-movie/',
  resolve: {
    alias: { 'iconv-lite': empty, jschardet: empty, fs: empty },
  },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Go-Movie',
        short_name: 'Go-Movie',
        description: 'Watch professional go games like a film',
        lang: 'en',
        start_url: '/go-movie/',
        scope: '/go-movie/',
        display: 'standalone',
        background_color: '#1c1a17',
        theme_color: '#1c1a17',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,json,sgf}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'],
  },
});
