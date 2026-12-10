import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import netlify from '@astrojs/netlify/functions';
import node from '@astrojs/node';

// The site runs on Node (Docker) by default; Netlify builds set
// DEPLOY_TARGET=netlify so the same config keeps working on both targets.
const adapter =
  process.env.DEPLOY_TARGET === 'netlify'
    ? netlify({ functionPerRoute: true })
    : node({ mode: 'standalone' });

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? 'https://website.com',
  adapter,
  output: 'server',
  integrations: [tailwind()],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ru'],
  },
  server: { port: 2999 },
  vite: {
    server: {
      allowedHosts: ['site', 'website.local', '.website.local'],
    },
  },
});
