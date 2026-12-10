import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import node from "@astrojs/node";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
var __filename = fileURLToPath(import.meta.url);
var __dirname = dirname(__filename);
var adapter = node({
    mode: "standalone",
});
// https://astro.build/config
// experimental: none. View transitions are stable in Astro 3; actions/i18n are
// not used by this single-locale admin app.
export default defineConfig({
    // Used for canonical URLs and absolute redirects; override per deployment.
    site: process.env.PUBLIC_SITE_URL ?? "http://localhost:3000",
    output: "server",
    adapter: adapter,
    integrations: [tailwind()],
    server: { port: 3000 },
    vite: {
        server: {
            allowedHosts: ['app', 'website.local', 'app.website.local', '.website.local'],
        },
        optimizeDeps: {
            // Linked workspace package: prebundling its generated types slows
            // dev reloads and serves stale modules.
            exclude: ["@kvads/gql"],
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
