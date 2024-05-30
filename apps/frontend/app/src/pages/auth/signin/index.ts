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
  process.env.EDGEDB_AUTH_BASE_URL || 'http://localhost:5670/branch/auth/ext/auth/';

export const GET: APIRoute = async ({ params, request, redirect, cookies }) => {
  const { verifier, challenge } = generatePKCE();
  const redirectUrl = new URL('ui/signin', EDGEDB_AUTH_BASE_URL);
  redirectUrl.searchParams.set('challenge', challenge);

  cookies.set(`edgedb-pkce-verifier=${verifier}`, {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'Strict'
  });
  return redirect(redirectUrl.href, 301);
};
