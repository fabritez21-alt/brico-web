import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://brico-web.vercel.app',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
