import type { APIRoute } from 'astro';
import { checkAuthCookie, getCookie } from '../../../utils';
import { randomBytes, createHash } from 'node:crypto';

/**
 * Generate a random Base64 url-encoded string, and derive a "challenge"
 * string from that string to use as proof that the request for a token
 * later is made from the same user agent that made the original request
 *
 * @returns {Object} The verifier and challenge strings
 */
/*
export const generatePKCE = () => {
  const verifier = randomBytes(32).toString('base64url');

  const challenge = createHash('sha256').update(verifier).digest('base64url');

  return { verifier, challenge };
};
*?

/**
 * In Node, the `req.url` is only the `pathname` portion of a URL. In
 * order to generate a full URL, we need to build the protocol and host
 * from other parts of the request.
 *
 * One reason we like to use `URL` objects here is to easily parse the
 * `URLSearchParams` from the request, and rather than do more error
 * prone string manipulation, we build a `URL`.
 *
 * @param {Request} req
 * @returns {URL}
 */

const BASE_URL = 'http://localhost:4000';
const EDGEDB_AUTH_BASE_URL =
  process.env.EDGEDB_AUTH_BASE_URL || 'http://localhost:10721/branch/main/ext/auth/';

export const GET: APIRoute = async ({ params, request, redirect, cookies }) => {
  const code = request.url.split('code=')[1];
  console.log('code', code);
  if (!code) {
    const error = params.error;
    return new Response(
      `OAuth callback is missing 'code'. OAuth provider responded with error: ${error}`,
      { status: 400 }
    );
  }
  console.log('cookie', request.headers.get('cookie'));
  let verifier = getCookie(request.headers.get('cookie'), 'edgedb-pkce-verifier');
  verifier = verifier!.toString().split('=')[0];
  console.log('verifier', verifier);
  // const verifier = cookies.get('edgedb-pkce-verifier');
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
  console.log('codeExchangeUrl', codeExchangeUrl);
  const codeExchangeResponse = await fetch(codeExchangeUrl.href, {
    method: 'GET'
  });

  if (!codeExchangeResponse.ok) {
    const text = await codeExchangeResponse.text();
    return new Response(`Error from the auth server: ${text}`, { status: 400 });
  }

  const { auth_token } = await codeExchangeResponse.json();
  console.log('auth_token', auth_token);
  cookies.set('Set-Cookie', `edgedb-auth-token=${auth_token}`);
  return redirect('http://localhost:3000/', 302);
  return new Response(null, {
    status: 301,
    headers: {
      'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`,
      Location: 'http://localhost:3000/'
    }
  });
};
