import { client } from './db';

/**
 * Handles the link in the email verification flow.
 *
 * @param {Request} req
 * @param {Response} res
 */
export const handleIdentity = async (req, res) => {
  const cookies = req.headers.cookie?.split('; ');
  const auth_token = cookies
    ?.find((cookie) => cookie.startsWith('edgedb-auth-token='))
    ?.split('=')[1];
  if (!auth_token) {
    res.status = 400;
    res.end(
      `Could not find 'edgedb-auth-token' in the cookie store. Is this the same user agent/browser that started the authorization flow?`
    );
    return;
  }

  const authedClient = client.withGlobals({
    'ext::auth::client_token': auth_token
  });

  const identities = (await authedClient.query(`
    with
      identity := assert_single((global ext::auth::ClientTokenIdentity)),
    select identity limit 1;
  `)) as { id: string }[];
  const identity = identities[0];
  if (identity) {
    res.writeHead(200, {
      'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`,
      'Content-Type': 'application/json'
    });

    res.write(JSON.stringify({ identity: identity.id }));
  } else {
    res.writeHead(400, {
      'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`,
      'Content-Type': 'application/json'
    });
  }

  res.end();
};
