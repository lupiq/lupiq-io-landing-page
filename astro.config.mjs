import {satteri} from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import {defineConfig} from 'astro/config';
import {linkAttributes, site} from './src/links.ts';

const externalLinks = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties?.href;
      if (typeof href !== 'string') return;
      for (const [key, value] of Object.entries(linkAttributes(href))) ctx.setProperty(node, key, value);
    },
  },
};

export default defineConfig({
  site,
  markdown: {
    processor: satteri({hastPlugins: [externalLinks]}),
    shikiConfig: {themes: {light: 'github-light', dark: 'github-dark'}},
  },
  integrations: [sitemap()],
});
