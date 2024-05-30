/* empty css                          */import { c as createAstro, d as createComponent, r as renderTemplate, m as maybeRenderHead, e as addAttribute } from '../astro_cd4424a1.mjs';
import 'html-escaper';

const $$Astro = createAstro();
const $$Update = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Update;
  Astro2.params;
  const BASE_URL = "http://localhost:4322";
  return renderTemplate`<!-- row 1 -->${maybeRenderHead()}<tr><form${addAttribute(`${BASE_URL}/1.json`, "hx-put")} hx-target="this" hx-swap="outerHTML"><th><label><input type="checkbox" class="checkbox"></label></th><td><div class="flex items-center space-x-3"><div class="avatar"><div class="mask mask-squircle w-12 h-12"><img src="/tailwind-css-component-profile-2@56w.png" alt="Avatar Tailwind CSS Component"></div></div><div><div class="font-bold">Hart Hagerty</div><div class="text-sm opacity-50">United States</div></div></div></td><td>
Zemlak, Daniel and Leannon
<br><span class="badge badge-ghost badge-sm">Desktop Support Technician</span></td><td><input type="text" name="color" placeholder="Purple" class="input input-ghost w-full max-w-xs"></td><th><button class="btn btn-ghost btn-xs">
save
</button></th></form></tr>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/update.astro", void 0);

const $$file = "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/update.astro";
const $$url = "/[id]/update";

export { $$Update as default, $$file as file, $$url as url };
