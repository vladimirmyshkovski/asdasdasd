import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import node from "@astrojs/node";
import sentry from "@sentry/astro";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const adapter = node({
  mode: "standalone",
});

// Build-time gated: without a DSN the SDK is not bundled at all.
const sentryDsn = process.env.PUBLIC_SENTRY_DSN;

// https://astro.build/config
export default defineConfig({
  output: "server",
  adapter,
  integrations: [
    tailwind(),
    ...(sentryDsn
      ? [
          sentry({
            release: { name: process.env.PUBLIC_SENTRY_RELEASE },
            errorHandler: (err) => console.warn(`[sentry] ${err.message}`),
          }),
        ]
      : []),
  ],
  server: { port: 3000 },
  vite: {
    server: {
      allowedHosts: ['app', 'website.local', 'app.website.local', '.website.local'],
    },
    resolve: {
      alias: {
        "@layouts": resolve(__dirname, "./src/layouts"),
        "@components": resolve(__dirname, "./src/components"),
        "@utils": resolve(__dirname, "./src/utils"),
        "@store": resolve(__dirname, "./src/store"),
        "@common": resolve(__dirname, "./src/common"),
        "@content": resolve(__dirname, "./src/content"),
      },
    },
  },
});