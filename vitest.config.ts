import { defineConfig } from 'vitest/config';
import { revealDefine } from './scripts/reveal-define.mjs';

export default defineConfig({
  define: revealDefine(),
  test: {
    include: ['src/**/*.test.ts'],
  },
});
