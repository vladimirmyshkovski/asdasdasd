/* empty css                          */import { c as createAstro, d as createComponent, r as renderTemplate, f as renderComponent, m as maybeRenderHead, e as addAttribute } from '../astro_cd4424a1.mjs';
import 'html-escaper';
import { $ as $$TableRow } from './index_9ff8eb01.mjs';
import './form_07f01759.mjs';

const $$Astro = createAstro();
const $$Test = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Test;
  return renderTemplate`${renderComponent($$result, "TableRow", $$TableRow, { "hx-swap-oob": "beforeend:#contacts-table", "id": "1", "swap": true, "checked": false, "src": "", "alt": "", "title": "", "description": "", "badge": "", "color": "", "text": "" })}${maybeRenderHead()}<input type="checkbox" id="modal-input" class="modal-toggle"${addAttribute(false, "checked")}>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/test.astro", void 0);

const $$file = "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/test.astro";
const $$url = "/[id]/test";

export { $$Test as default, $$file as file, $$url as url };
