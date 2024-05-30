/* empty css                          */import { c as createAstro, d as createComponent, r as renderTemplate, m as maybeRenderHead, e as addAttribute, f as renderComponent, g as renderSlot } from '../astro_cd4424a1.mjs';
import 'html-escaper';

const $$Astro$4 = createAstro();
const $$ModalButton = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$4, $$props, $$slots);
  Astro2.self = $$ModalButton;
  const { path, text, target, trigger, swap } = Astro2.props;
  return renderTemplate`<!-- The button to open modal -->${maybeRenderHead()}<label class="btn" for="modal-input"${addAttribute(path, "hx-get")}${addAttribute(target, "hx-target")}${addAttribute(trigger, "hx-trigger")}${addAttribute(swap, "hx-swap")}>${text}</label>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/modal/ModalButton.astro", void 0);

const $$Astro$3 = createAstro();
const $$TableRowSwapped = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$3, $$props, $$slots);
  Astro2.self = $$TableRowSwapped;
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
  return renderTemplate`${maybeRenderHead()}<tr hx-swap-oob="outerHTML:#row1"><th><label><input type="checkbox" class="checkbox"${addAttribute(checked, "checked")} name="ids"${addAttribute(id, "value")}></label></th><td><div class="flex items-center space-x-3"><div class="avatar"><div class="mask mask-squircle w-12 h-12"><img${addAttribute(src, "src")}${addAttribute(alt, "alt")}></div></div><div><div class="font-bold">${title}</div><div class="text-sm opacity-50">${description}</div></div></div></td><td>${text}<br><span class="badge badge-ghost badge-sm">${badge}</span></td><td>${color}</td><th>${renderComponent($$result, "ModalButton", $$ModalButton, { "text": "edit", "path": `${BASE_URL}/${id}/form`, "trigger": "click", "target": "body", "swap": "beforeend" })}</th></tr>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/table/TableRowSwapped.astro", void 0);

const $$Astro$2 = createAstro();
const $$Form$1 = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$2, $$props, $$slots);
  Astro2.self = $$Form$1;
  return renderTemplate`${maybeRenderHead()}<form class="card-body" hx-put="/1/form" hx-swap="delete" hx-target="#wrapper"><div class="form-control"><label class="label"><span class="label-text">Email</span></label><input type="email" placeholder="email" class="input input-bordered" required></div><div class="form-control"><label class="label"><span class="label-text">Password</span></label><input type="password" placeholder="password" class="input input-bordered" required><label class="label"><a href="#" class="label-text-alt link link-hover">Forgot password?</a></label></div><div class="form-control mt-6"><button class="btn btn-primary">Login</button></div></form>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/form/Form.astro", void 0);

const $$Astro$1 = createAstro();
const $$Modal = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$Modal;
  return renderTemplate`<!-- Put this part before </body> tag -->${maybeRenderHead()}<div id="wrapper"><input type="checkbox" id="modal-input" class="modal-toggle"${addAttribute(true, "checked")}><div class="modal" id="modal"><div class="modal-box"><label for="modal-input" onclick="wrapper.remove()" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
✕
</label><div class="flex-shrink-0 w-full" id="modal-content"><div class="text-center htmx-indicator"><span>
Loading...
</span></div></div>${renderSlot($$result, $$slots["default"])}</div><label for="modal-input" class="hidden modal-backdrop">
Close
</label></div></div>`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/components/modal/Modal.astro", void 0);

const $$Astro = createAstro();
const $$Form = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Form;
  let updated = false;
  if (Astro2.request.method === "PUT") {
    const params = Astro2.params;
    params.id;
    const formData = await Astro2.request.formData();
    formData.get("color");
    console.log("put");
    updated = true;
  }
  return renderTemplate`${updated ? renderTemplate`${renderComponent($$result, "TableRow", $$TableRowSwapped, { "swap": true, "id": "1", "src": "https://aui.atlassian.com/aui/8.8/docs/images/avatar-person.svg", "alt": "alt", "title": "Next Title", "text": "Next Text", "description": "next desc", "checked": false, "badge": "", "color": "" })}` : renderTemplate`${renderComponent($$result, "Modal", $$Modal, {}, { "default": ($$result2) => renderTemplate`${renderComponent($$result2, "CustomForm", $$Form$1, {})}` })}`}`;
}, "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/form.astro", void 0);

const $$file = "/home/narnik/Projects/TypeScript/Adverstment/backend/monorepo/apps/frontend/publications/src/pages/[id]/form.astro";
const $$url = "/[id]/form";

const form = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Form,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

export { $$ModalButton as $, form as f };
