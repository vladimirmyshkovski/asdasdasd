import { randomBytes, createHash } from 'node:crypto';
/*
There is currently no way to get a `.astro` route to just return the HTML
without the CSS and JS. This is a workaround to remove the CSS and JS from
the HTML response of HTMX fragment routes.

The premise here is that HTMX fragments won't required additional styles because
the Tailwind for the entire experience is alreay precomputed. And second that it will
not require additional JS because ... HTMX.
*/
const HTMX_FRAGMENT_ROUTES: string[] = ['/partials'];
const AUTH_ROUTES: string[] = ['auth/signin', 'auth/signup'];
const CALLBACK_ROUTES: string[] = ['/auth/callback'];
const EDGEDB_AUTH_BASE_URL =
  process.env.EDGEDB_AUTH_BASE_URL || 'http://localhost:10721/branch/main/ext/auth/';

const generatePKCE = () => {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
};

export const onRequest = async (context, next) => {
  const response = await next();
  let html = await response.text();

  // Process `/auth/callback` route
  if (CALLBACK_ROUTES.find((route) => context.request.url.includes(route))) {
    console.log('rec.cookies', context.request.headers.cookies);
    const code = context.request.url.split('code=')[1];
    if (!code) {
      const error = context.params.error;
      return new Response(
        `OAuth callback is missing 'code'. OAuth provider responded with error: ${error}`,
        { status: 400 }
      );
    }

    let verifier = context.cookies.get('edgedb-pkce-verifier').value as string | undefined;
    console.log('callback route verifier', verifier);
    if (!verifier) {
      return new Response(
        `Could not find 'verifier' in the cookie store. Is this the \
same user agent/browser that started the authorization flow?`,
        { status: 400 }
      );
    }

    const codeExchangeUrl = new URL('token', EDGEDB_AUTH_BASE_URL);
    codeExchangeUrl.searchParams.set('code', code);
    codeExchangeUrl.searchParams.set('verifier', verifier);
    const codeExchangeResponse = await fetch(codeExchangeUrl.href, {
      method: 'GET'
    });
    if (!codeExchangeResponse.ok) {
      const text = await codeExchangeResponse.text();
      return new Response(`Error from the auth server: ${text}`, { status: 400 });
    }

    const { auth_token } = await codeExchangeResponse.json();
    console.log('auth_token', auth_token);
    context.cookies.set(`edgedb-auth-token`, `${auth_token}`);
    // return context.redirect('/', 302);

    return new Response(null, {
      status: 302,
      headers: {
        Location: '/', // redirectUrl.href,
        'Set-Cookie': `edgedb-auth-token=${auth_token}; Path=/;`
      }
    });
  }

  if (HTMX_FRAGMENT_ROUTES.find((route) => context.request.url.includes(route))) {
    // Delete the CSS and JS from the HTML response
    html = html.replace(/<style(.*)<\/style>/s, '');
    html = html.replace(/<script(.*)<\/script>/s, '');
  }

  // Process routes where the user should be authorized, and if not authorized, redirect to `/auth/signin`
  if (
    !AUTH_ROUTES.find((route) => context.request.url.includes(route)) ||
    !CALLBACK_ROUTES.find((route) => context.request.url.includes(route))
  ) {
    const isAuth = context.cookies.get(`edgedb-auth-token`, '');

    console.log('isAuth', isAuth);

    if (!isAuth) {
      const { verifier, challenge } = generatePKCE();
      console.log('auth route verifier', verifier);
      console.log('auth route challenge', challenge);
      const redirectUrl = new URL(`ui/signin`, EDGEDB_AUTH_BASE_URL);
      redirectUrl.searchParams.set('challenge', challenge);

      context.cookies.set(`edgedb-pkce-verifier`, verifier);
      // return Response.redirect(redirectUrl.href, 302);
      return new Response(null, {
        status: 302,
        headers: {
          Location: redirectUrl.href,
          'Set-Cookie': `edgedb-pkce-verifier=${verifier}; Path=/;`
        }
      });
    }
  }
  // Process `/auth/signin` and `/auth/signup` routes
  if (AUTH_ROUTES.find((route) => context.request.url.includes(route))) {
    const path = context.url.pathname.split('/').slice(-1)[0];
    const { verifier, challenge } = generatePKCE();
    console.log('signin / signup route verifier', verifier);
    const redirectUrl = new URL(`ui/${path}`, EDGEDB_AUTH_BASE_URL);
    redirectUrl.searchParams.set('challenge', challenge);

    context.cookies.set(`edgedb-pkce-verifier`, verifier);
    return Response.redirect(redirectUrl.href, 302);
  }
  console.log('before response in middleware');
  return new Response(html, {
    status: 200,
    headers: response.headers
  });
};
