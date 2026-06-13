import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import netlify from '@astrojs/netlify/functions';
import node from '@astrojs/node';

const adapter =
  node({
    mode: 'standalone'
  }) ||
  netlify({
    functionPerRoute: true
  });
// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter,
  integrations: [tailwind()],
  content: ['./src/**/*.{astro,html,svelte,vue,js,ts,jsx,tsx}']
});
