import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://example.vercel.app',
  build: { format: 'directory' },
  integrations: [mdx(), tailwind({ applyBaseStyles: false }), sitemap()]
});
