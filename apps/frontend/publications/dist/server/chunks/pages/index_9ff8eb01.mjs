/* empty css                          */import { c as createAstro, d as createComponent, r as renderTemplate, g as renderSlot, h as renderHead, e as addAttribute, m as maybeRenderHead, f as renderComponent } from '../astro_cd4424a1.mjs';
import 'html-escaper';
import { $ as $$ModalButton } from './form_07f01759.mjs';

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw || cooked.slice()) }));
var _a;
const $$Astro$6 = createAstro();
const $$Layout = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$6, $$props, $$slots);
  Astro2.self = $$Layout;
  const { title } = Astro2.props;
  return renderTemplate(_a || (_a = __template(['<html lang="en" data-theme="corporate"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><meta name="generator"', "><title>", "</title>", "</head><body>", '<!--Footer /--><script src="https://unpkg.com/htmx.org@1.9.6" integrity="sha384-FhXw7b6AlE/jyjlZH5iHa/tTe9EpJ1Y55RjcgPbjeWMskSxZt1v9qkxLJWNJaGni" crossorigin="anonymous"><\/script></body></html>'])), addAttribute(Astro2.generator, "content"), title, renderHead(), renderSlot($$result, $$slots["default"]));
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/layouts/Layout.astro", void 0);

const $$Astro$5 = createAstro();
const $$TableHeader = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$5, $$props, $$slots);
  Astro2.self = $$TableHeader;
  const { checkbox, items } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<thead><tr><th><label><input type="checkbox" class="checkbox"${addAttribute(checkbox, "aria-checked")}></label></th>${items.map(
    (item) => renderTemplate`<th>${item}</th>`
  )}</tr></thead>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/table/TableHeader.astro", void 0);

const $$Astro$4 = createAstro();
const $$TableFooter = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$4, $$props, $$slots);
  Astro2.self = $$TableFooter;
  const { items } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<tfoot><tr><th></th>${items.map(
    (item) => renderTemplate`<th>${item}</th>`
  )}</tr></tfoot>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/table/TableFooter.astro", void 0);

const $$Astro$3 = createAstro();
const $$TableRow = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$3, $$props, $$slots);
  Astro2.self = $$TableRow;
  const BASE_URL = "http://localhost:4322";
  const {
    id,
    swap,
    checked,
    src,
    alt,
    title,
    description,
    badge,
    color,
    text
  } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<tr hx-target="this" hx-swap="outerHTML"${addAttribute(`row${id}`, "id")}><th><label><input type="checkbox" class="checkbox"${addAttribute(checked, "checked")} name="ids"${addAttribute(id, "value")}></label></th><td><div class="flex items-center space-x-3"><div class="avatar"><div class="mask mask-squircle w-12 h-12"><img${addAttribute(src, "src")}${addAttribute(alt, "alt")}></div></div><div><div class="font-bold">${title}</div><div class="text-sm opacity-50">${description}</div></div></div></td><td>${text}<br><span class="badge badge-ghost badge-sm">${badge}</span></td><td>${color}</td><th>${renderComponent($$result, "ModalButton", $$ModalButton, { "text": "edit", "path": `${BASE_URL}/${id}/form`, "trigger": "click", "target": "body", "swap": "beforeend" })}</th></tr>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/table/TableRow.astro", void 0);

const $$Astro$2 = createAstro();
const $$Table = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$2, $$props, $$slots);
  Astro2.self = $$Table;
  const checkbox = false;
  const items = ["Name", "Job", "Favorite color"];
  const src = "https://aui.atlassian.com/aui/latest/docs/images/avatar-person.svg";
  const alt = "avatar";
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, { "title": "" }, { "default": ($$result2) => renderTemplate`${maybeRenderHead()}<div class="overflow-x-auto"><table class="table"><!-- head -->${renderComponent($$result2, "TableHeader", $$TableHeader, { "items": items, "checkbox": checkbox })}<tbody id="table-content"><!-- row 1 -->${renderComponent($$result2, "TableRow", $$TableRow, { "id": "1", "src": src, "alt": alt, "title": "Title", "text": "Text", "description": "desc", "checked": false, "swap": false, "badge": "", "color": "" })}<!-- foot -->${renderComponent($$result2, "TableFooter", $$TableFooter, { "items": items })}</tbody></table></div>` })}`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/table/Table.astro", void 0);

const $$Astro$1 = createAstro();
const $$Index$1 = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$Index$1;
  return renderTemplate`${renderComponent($$result, "Table", $$Table, {})}`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/index.astro", void 0);

const $$file$1 = "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/index.astro";
const $$url$1 = "";

const index$1 = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index$1,
  file: $$file$1,
  url: $$url$1
}, Symbol.toStringTag, { value: 'Module' }));

const $$Astro = createAstro();
const $$Index = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Index;
  const { id } = Astro2.params;
  const checked = false;
  const title = "string";
  const description = "string";
  const badge = "string";
  const color = "string";
  const text = "string";
  return renderTemplate`${renderComponent($$result, "TableRow", $$TableRow, { "text": text, "color": color, "badge": badge, "description": description, "title": title, "src": "", "alt": "", "checked": false, "badge": "", "color": "", "swap": true, "checked": checked, "id": String(id) })}`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/index.astro", void 0);

const $$file = "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/index.astro";
const $$url = "/[id]";

const index = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

export { $$TableRow as $, index as a, index$1 as i };
