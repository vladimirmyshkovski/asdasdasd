export { renderers } from '../renderers.mjs';
export { onRequest } from '../middleware2.mjs';

const page = () => import('./pages/form_07f01759.mjs').then(n => n.f);

export { page };
