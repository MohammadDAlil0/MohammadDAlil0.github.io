// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// `site` is the public URL of the deployed portfolio. It is used for the
// sitemap and social-preview links. Change it if you deploy somewhere else
// (a custom domain, Vercel, Netlify, ...).
export default defineConfig({
  site: 'https://mohammaddalil0.github.io',
  integrations: [sitemap()],
});
