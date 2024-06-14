import { setToken, setAuth } from '../store/auth';
import { randomBytes, createHash } from 'node:crypto';

export const SERVER_PORT = 3000;
/**
 * You can get this value by running `edgedb instance credentials`.
 * Value should be:
 * `${protocol}://${host}:${port}/branch/${branch}/ext/auth/
 */
export const EDGEDB_AUTH_BASE_URL =
  process.env.EDGEDB_AUTH_BASE_URL || 'http://localhost:10721/db/auth/branch/auth/ext/auth/';
/**
 * Generate a random Base64 url-encoded string, and derive a "challenge"
 * string from that string to use as proof that the request for a token
 * later is made from the same user agent that made the original request
 *
 * @returns {Object} The verifier and challenge strings
 */
export const generatePKCE = () => {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
};

export function setCookie(name: string, value: string, days: number) {
  let expires = '';
  if (days) {
    var date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = '; expires=' + date.toUTCString();
  }
  document.cookie = name + '=' + (value || '') + expires + '; path=/';
}

export function getCookie(cookie: string | null, name: string): string | null {
  const nameEQ = name + '=';
  if (cookie) {
    const ca = cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) == ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) == 0) {
        return c.substring(nameEQ.length, c.length);
      }
    }
  }
  return null;
}

// 'Set-Cookie': `edgedb-auth-token=${auth_token};  HttpOnly; Path=/; Secure; SameSite=Strict`,
export function checkAuthCookie(cookie: string | null): boolean {
  const token = getCookie(cookie, process.env.COOKIE_PREFIX || 'edgedb-auth-token');
  console.log('token!!!', token);
  console.log(setToken(token));
  return Boolean(token);
}
