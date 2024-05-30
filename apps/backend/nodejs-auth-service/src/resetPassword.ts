import { SERVER_PORT, EDGEDB_AUTH_BASE_URL } from './config';
import { getRequestUrl } from './base';

/**
 * Render a simple reset password UI
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleUiResetPassword = async (req, res) => {
  const url = getRequestUrl(req);
  const reset_token = url.searchParams.get('reset_token');
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <html>
      <body>
        <form method="POST" action="http://localhost:${SERVER_PORT}/auth/reset-password">
          <input type="hidden" name="reset_token" value="${reset_token}">
          <label>
            New password:
            <input type="password" name="password" required>
          </label>
          <button type="submit">Reset Password</button>
        </form>
      </body>
    </html>
  `);
};

/**
 * Send new password with reset token to EdgeDB Auth.
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleResetPassword = async (req, res) => {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk.toString();
  });
  req.on('end', async () => {
    console.log('body', body);
    const { reset_token, password } = JSON.parse(body);
    if (!reset_token || !password) {
      res.status = 400;
      res.end(
        `Request body malformed. Expected JSON body with 'reset_token' and 'password' keys, but got: ${body}`
      );
      return;
    }
    const provider = 'builtin::local_emailpassword';
    const cookies = req.headers.cookie.split('; ');
    const verifier = cookies
      .find((cookie) => cookie.startsWith('edgedb-pkce-verifier='))
      .split('=')[1];
    if (!verifier) {
      res.status = 400;
      res.end(
        `Could not find 'verifier' in the cookie store. Is this the same user agent/browser that started the authorization flow?`
      );
      return;
    }
    const resetUrl = new URL('reset-password', EDGEDB_AUTH_BASE_URL);
    const resetResponse = await fetch(resetUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reset_token,
        provider,
        password
      })
    });
    if (!resetResponse.ok) {
      const text = await resetResponse.text();
      res.status = 400;
      res.end(`Error from the auth server: ${text}`);
      return;
    }
    const { code } = await resetResponse.json();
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
    res.writeHead(204, {
      'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`
    });
    res.end();
  });
};
