// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { revealDefine } from './scripts/reveal-define.mjs';
import { lfRaw } from './scripts/lf-raw.mjs';

const repoBase = process.env.HBW_BASE ?? '/Here-Be-Worlds';

// https://astro.build/config
export default defineConfig({
  site: process.env.HBW_SITE ?? 'https://herebeworlds.org',
  base: repoBase,
  integrations: [react()],
  vite: {
    // Markdown vždy s konci řádků LF, i když ho Git na Windows převede na CRLF (scripts/lf-raw.mjs)
    plugins: [lfRaw()],
    // dnešek atlasu a skryté světy (postupné odkrývání, src/lib/reveal.ts)
    define: revealDefine(),
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client'],
      needsInterop: ['react-dom', 'react-dom/client'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
  },
});
