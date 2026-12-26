import { defineConfig, mergeConfig } from 'vitest/config';
import { baseConfig } from './base-config.js';

// No React plugin here: desktop is on Vite 6 and the web packages on Vite 8,
// so each consumer adds the plugin-react that matches its Vite.
export const uiConfig = mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      // Resolved from the consuming package's root.
      setupFiles: ['./vitest.setup.ts'],
    },
  }),
);
