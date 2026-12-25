import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vegan.place',
  build: { concurrency: 4 },
  devToolbar: { enabled: false },
  integrations: [sitemap()],
});
