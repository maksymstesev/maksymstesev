// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// With a custom domain: set `site` to it, change `base` to '/',
// and add the domain to public/CNAME.
export default defineConfig({
  site: 'https://maksymstesev.github.io',
  base: '/maksymstesev',
  vite: { plugins: [tailwindcss()] },
});
