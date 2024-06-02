import { EDGEDB_AUTH_BASE_URL } from './config';
import { generatePKCE } from './base';

/**
 * Redirects browser requests to EdgeDB Auth UI sign in page with the
 * PKCE challenge, and saves PKCE verifier in an HttpOnly cookie.
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleUiSignIn = async (req, res) => {
  console.log('asdasd');
  const { verifier, challenge } = generatePKCE();

  console.log('verifier', verifier);
  console.log('challenge', challenge);

  const redirectUrl = new URL('ui/signin', EDGEDB_AUTH_BASE_URL);
  redirectUrl.searchParams.set('challenge', challenge);

  res.writeHead(302, {
    'Set-Cookie': `edgedb-pkce-verifier=${verifier}; HttpOnly; Path=/; Secure; SameSite=Strict`,
    Location: redirectUrl.href
  });
  res.end();
};
/**
 * Handles sign in with email and password.
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleSignIn = async (req, res) => {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk.toString();
  });
  req.on('end', async () => {
    const pkce = generatePKCE();
    const { email, password, provider } = JSON.parse(body);
    if (!email || !password || !provider) {
      res.status = 400;
      res.end(
        `Request body malformed. Expected JSON body with 'email', 'password', and 'provider' keys, but got: ${body}`
      );
      return;
    }

    const authenticateUrl = new URL('authenticate', EDGEDB_AUTH_BASE_URL);
    const authenticateResponse = await fetch(authenticateUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        challenge: pkce.challenge,
        email,
        password,
        provider
      })
    });

    if (!authenticateResponse.ok) {
      const text = await authenticateResponse.text();
      res.status = 400;
      res.end(`Error from the auth server: ${text}`);
      return;
    }

    const { code } = await authenticateResponse.json();

    const tokenUrl = new URL('token', EDGEDB_AUTH_BASE_URL);
    tokenUrl.searchParams.set('code', code);
    tokenUrl.searchParams.set('verifier', pkce.verifier);
    const tokenResponse = await fetch(tokenUrl.href, {
      method: 'get'
    });

    if (!tokenResponse.ok) {
      const text = await authenticateResponse.text();
      res.status = 400;
      res.end(`Error from the auth server: ${text}`);
      return;
    }

    const { auth_token } = await tokenResponse.json();
    res.writeHead(204, {
      'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`
    });
    res.end();
  });
};
