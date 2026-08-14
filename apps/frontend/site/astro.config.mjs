import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import netlify from '@astrojs/netlify/functions';
import node from '@astrojs/node';
var adapter = node({
    mode: 'standalone'
}) ||
    netlify({
        functionPerRoute: true
    });
// https://astro.build/config
export default defineConfig({
    adapter: adapter,
    output: 'server',
    integrations: [tailwind()],
    i18n: {
        defaultLocale: "en",
        locales: ["en", "ru"]
    },
    content: ['./src/**/*.{astro,html,svelte,vue,js,ts,jsx,tsx}'],
    server: { port: 2999 },
    vite: {
        server: {
            allowedHosts: ['site', 'website.local', '.website.local'],
        },
    },
});
