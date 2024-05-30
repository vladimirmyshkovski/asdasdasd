import { SERVER_PORT, EDGEDB_AUTH_BASE_URL } from './config';
import { generatePKCE } from './base';
/**
 * Request a password reset for an email.
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleSendPasswordResetEmail = async (req, res) => {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk.toString();
  });
  req.on('end', async () => {
    const { email } = JSON.parse(body);
    const reset_url = `http://localhost:${SERVER_PORT}/auth/ui/reset-password`;
    const provider = 'builtin::local_emailpassword';
    const pkce = generatePKCE();

    const sendResetUrl = new URL('send-reset-email', EDGEDB_AUTH_BASE_URL);
    const sendResetResponse = await fetch(sendResetUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        provider,
        reset_url,
        challenge: pkce.challenge
      })
    });

    if (!sendResetResponse.ok) {
      const text = await sendResetResponse.text();
      res.status = 400;
      res.end(`Error from auth server: ${text}`);
      return;
    }

    const { email_sent } = await sendResetResponse.json();

    res.writeHead(200, {
      'Set-Cookie': `edgedb-pkce-verifier=${pkce.verifier}; HttpOnly; Path=/; Secure; SameSite=Strict`
    });
    res.end(`Reset email sent to '${email_sent}'`);
  });
};
