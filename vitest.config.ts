import { defineConfig } from 'vitest/config';
import { revealDefine } from './scripts/reveal-define.mjs';
import { lfRaw } from './scripts/lf-raw.mjs';

export default defineConfig({
  define: revealDefine(),
  plugins: [lfRaw()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
