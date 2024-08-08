import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import node from '@astrojs/node';
import partytown from '@astrojs/partytown';
import react from '@astrojs/react';

const adapter =
  node({
    mode: 'standalone'
  })

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter,
  integrations: [
    tailwind(),
    // svelte(),
    // AstroPWA({
    //   workbox: {
    //     navigateFallback: '/404'
    //   }
    // }),
    partytown(),
    react()
    // purgecss(),
  ],
  // content: ['./src/**/*.{astro,html,svelte,vue,js,ts,jsx,tsx}'],
  server: { port: 3000 }
});
