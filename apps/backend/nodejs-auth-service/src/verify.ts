import { client } from './db';
import { EDGEDB_AUTH_BASE_URL } from './config';
import { getRequestUrl } from './base';
/**
 * Handles the link in the email verification flow.
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleVerify = async (req, res) => {
  const requestUrl = getRequestUrl(req);
  const verification_token = requestUrl.searchParams.get('verification_token');
  if (!verification_token) {
    res.status = 400;
    res.end(
      `Verify request is missing 'verification_token' search param. The verification email is malformed.`
    );
    return;
  }

  console.log('verification_token', verification_token);

  const cookies = req.headers.cookie?.split('; ');
  const verifier = cookies
    ?.find((cookie) => cookie.startsWith('edgedb-pkce-verifier='))
    ?.split('=')[1];
  if (!verifier) {
    res.status = 400;
    res.end(
      `Could not find 'verifier' in the cookie store. Is this the same user agent/browser that started the authorization flow?`
    );
    return;
  }

  const verifyUrl = new URL('verify', EDGEDB_AUTH_BASE_URL);
  const verifyResponse = await fetch(verifyUrl.href, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      verification_token,
      verifier,
      provider: 'builtin::local_emailpassword'
    })
  });

  if (!verifyResponse.ok) {
    const text = await verifyResponse.text();
    res.status = 400;
    res.end(`Error from the auth server: ${text}`);
    return;
  }

  const { code } = await verifyResponse.json();

  const tokenUrl = new URL('token', EDGEDB_AUTH_BASE_URL);
  tokenUrl.searchParams.set('code', code);
  tokenUrl.searchParams.set('verifier', verifier);
  const tokenResponse = await fetch(tokenUrl.href, {
    method: 'get'
  });

  if (!tokenResponse.ok) {
    const text = await tokenResponse.text();
    res.status = 400;
    res.end(`Error from the auth server: ${text}`);
    return;
  }

  const { auth_token } = await tokenResponse.json();

  const authedClient = client.withGlobals({
    'ext::auth::client_token': auth_token
  });
  await authedClient.query(`
    with
      identity := (global ext::auth::ClientTokenIdentity),
      emailFactor := (
        select ext::auth::EmailFactor filter .identity = identity
      ),
    insert User {
      # email := emailFactor.email,
      identity := identity
    };
  `);

  res.writeHead(204, {
    'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`
  });

  console.log('123');
  res.end();
};
