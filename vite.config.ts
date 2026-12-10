import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { defineConfig } from 'vitest/config';

// @sabaki/sgf lädt beim Import Node-Module, die im Browser nicht gebraucht werden
const empty = fileURLToPath(new URL('./src/shims/empty.cjs', import.meta.url));

export default defineConfig({
  base: '/go-movie/',
  resolve: {
    alias: { 'iconv-lite': empty, jschardet: empty, fs: empty },
  },
  plugins: [preact()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'],
  },
});
