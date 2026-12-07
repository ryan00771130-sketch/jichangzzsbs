import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://jichangzz.sbs',
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/go/'),
    }),
  ],
});
