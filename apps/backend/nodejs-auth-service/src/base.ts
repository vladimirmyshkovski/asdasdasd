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
export const getRequestUrl = (req) => {
  const protocol = req.connection.encrypted ? 'https' : 'http';
  const url = new URL(req.url, `${protocol}://${req.headers.host}`);
  return url;
};
