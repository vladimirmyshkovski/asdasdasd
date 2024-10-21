import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import node from "@astrojs/node";
import partytown from "@astrojs/partytown";
import react from "@astrojs/react";

const adapter = node({
  mode: "standalone",
});

// https://astro.build/config
export default defineConfig({
  output: "server",
  adapter,
  integrations: [tailwind(), partytown(), react()],
  server: { port: 3000 },
});
