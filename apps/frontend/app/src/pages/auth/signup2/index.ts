import type { APIRoute } from 'astro';
import { checkAuthCookie } from '../../../utils';
import { randomBytes, createHash } from 'node:crypto';

const generatePKCE = () => {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
};

const BASE_URL = 'http://localhost:4000';
const EDGEDB_AUTH_BASE_URL =
  process.env.EDGEDB_AUTH_BASE_URL || 'http://localhost:10721/branch/auth/ext/auth/';

export const GET: APIRoute = async ({ params, request, redirect, cookies }) => {
  const { verifier, challenge } = generatePKCE();
  const redirectUrl = new URL('ui/signup', EDGEDB_AUTH_BASE_URL);
  redirectUrl.searchParams.set('challenge', challenge);

  console.log('verifier', verifier);
  console.log('challenge', challenge);
  console.log('signup URL', redirectUrl.href);
  /*
  return new Response(
    JSON.stringify({
      message: 'Your name was: ' + ''
    }),
    {
      status: 200
    }
  );
  */
  // return Response.redirect(redirectUrl.href, 302);

  cookies.set(`edgedb-pkce-verifier=${verifier}`, {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'Strict'
  });
  return redirect(redirectUrl.href, 302);

  return new Response(null, {
    status: 302,
    headers: {
      'Set-Cookie': `edgedb-pkce-verifier=${verifier}; HttpOnly; Path=/; Secure; SameSite=Strict`,
      Location: redirectUrl.href
    }
  });
};
