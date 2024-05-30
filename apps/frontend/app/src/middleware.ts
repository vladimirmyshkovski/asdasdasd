import { randomBytes, createHash } from 'node:crypto';
/*
There is currently no way to get a `.astro` route to just return the HTML
without the CSS and JS. This is a workaround to remove the CSS and JS from
the HTML response of HTMX fragment routes.

The premise here is that HTMX fragments won't required additional styles because
the Tailwind for the entire experience is alreay precomputed. And second that it will
not require additional JS because ... HTMX.
*/
const HTMX_FRAGMENT_ROUTES = ['/partials'];
const AUTH_ROUTES = ['auth/signin', 'auth/signup'];
const BASE_URL = 'http://localhost:4000';
const EDGEDB_AUTH_BASE_URL =
  process.env.EDGEDB_AUTH_BASE_URL || 'http://localhost:5670/branch/auth/ext/auth/';

const generatePKCE = () => {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
};

export const onRequest = async (context, next) => {
  const response = await next();
  let html = await response.text();

  if (HTMX_FRAGMENT_ROUTES.find((route) => context.request.url.includes(route))) {
    // Delete the CSS and JS from the HTML response
    html = html.replace(/<style(.*)<\/style>/s, '');
    html = html.replace(/<script(.*)<\/script>/s, '');
  }
  if (AUTH_ROUTES.find((route) => context.request.url.includes(route))) {
    const path = context.url.pathname.split('/').slice(-1)[0];
    const { verifier, challenge } = generatePKCE();
    const redirectUrl = new URL(`ui/${path}`, EDGEDB_AUTH_BASE_URL);
    redirectUrl.searchParams.set('challenge', challenge);
    return Response.redirect(redirectUrl.href, 302);
  }

  return new Response(html, {
    status: 200,
    headers: response.headers
  });
};
