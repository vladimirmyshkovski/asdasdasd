import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import node from '@astrojs/node';
import sentry from '@sentry/astro';

// The site runs on Node (Docker) by default; Netlify builds set
// DEPLOY_TARGET=netlify so the same config keeps working on both targets.
const adapter =
  process.env.DEPLOY_TARGET === 'netlify' ? netlify() : node({ mode: 'standalone' });

// Sentry is build-time gated: without a DSN the SDK is not bundled at all.
const sentryDsn = process.env.PUBLIC_SENTRY_DSN;
const sentryIntegration = sentry({
  release: { name: process.env.PUBLIC_SENTRY_RELEASE },
  errorHandler: (err) => console.warn(`[sentry] ${err.message}`),
});

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? 'https://website.com',
  adapter,
  output: 'server',
  integrations: sentryDsn ? [sentryIntegration] : [],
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
