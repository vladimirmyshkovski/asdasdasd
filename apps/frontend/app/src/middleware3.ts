import { randomBytes, createHash } from 'node:crypto';
/*
There is currently no way to get a `.astro` route to just return the HTML
without the CSS and JS. This is a workaround to remove the CSS and JS from
the HTML response of HTMX fragment routes.

The premise here is that HTMX fragments won't required additional styles because
the Tailwind for the entire experience is alreay precomputed. And second that it will
not require additional JS because ... HTMX.
*/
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

      context.cookies.set(`edgedb-pkce-verifier`, verifier, {
        path: '/',
        httpOnly: true,
        secure: true,
        sameSite: 'strict'
      });
      return new Response(null, {
        status: 302,
        headers: {
          Location: redirectUrl.href,
          'Set-Cookie': `edgedb-pkce-verifier=${verifier}; Path=/;`
        }
      });
    }
  }
  return next();
};
