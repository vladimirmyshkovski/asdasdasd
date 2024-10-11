import { createHash, randomBytes } from 'node:crypto';
import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  AUTH_SERVICE_NAME,
  AuthServiceClient,
  AuthServiceErrorCode,
  GetCurrentAccountResponse,
} from '@kvads/proto/dist/target/auth/auth.pb';
import { parseGRPCResponse } from '../common/helpers';
import { ClassLoggerDecorator as Logger } from '../common/decorators';
import { logger } from './auth.logger';

/**
 * You can get this value by running `edgedb instance credentials`.
 * Value should be:
 * `${protocol}://${host}:${port}/branch/${branch}/ext/auth/
 */
export const EDGEDB_AUTH_BASE_URL = process.env.EDGEDB_AUTH_BASE_URL;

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

@Logger()
@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = logger;
  private authGRPCService: AuthServiceClient;
  constructor(@Inject(AUTH_SERVICE_NAME) private authClient: ClientGrpc) {}

  onModuleInit() {
    this.authGRPCService =
      this.authClient.getService<AuthServiceClient>(AUTH_SERVICE_NAME);
  }

  async signIn(request: { email: string; password: string }) {
    const pkce = generatePKCE();
    const { email, password } = request;
    const provider = '1';

    if (!email || !password || !provider) {
      throw new BadRequestException(
        `Request body malformed. Expected JSON body with 'email', 'password', and 'provider' keys, but got: ${request}`,
      );
    }

    const authenticateUrl = new URL('authenticate', EDGEDB_AUTH_BASE_URL);
    const authenticateResponse = await fetch(authenticateUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challenge: pkce.challenge,
        email,
        password,
        provider,
      }),
    });

    if (!authenticateResponse.ok) {
      const text = await authenticateResponse.text();
      throw new BadRequestException(`Error from the auth server: ${text}`);
    }

    const { code } = await authenticateResponse.json();

    const tokenUrl = new URL('token', EDGEDB_AUTH_BASE_URL);
    tokenUrl.searchParams.set('code', code);
    tokenUrl.searchParams.set('verifier', pkce.verifier);
    const tokenResponse = await fetch(tokenUrl.href, {
      method: 'get',
    });

    if (!tokenResponse.ok) {
      const text = await authenticateResponse.text();
      throw new BadRequestException(`Error from the auth server: ${text}`);
    }

    const { auth_token } = (await tokenResponse.json()) as {
      auth_token: string;
    };
    // res.writeHead(204, {
    //   'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`
    // });
    // res.end();
    return { auth_token };
  }

  async signUp(request: { email: string; password: string }) {
    const pkce = generatePKCE();
    const { email, password } = request;
    const provider = '1';
    if (!email || !password || !provider) {
      throw new BadRequestException(
        `Request body malformed. Expected JSON body with 'email', 'password', and 'provider' keys, but got: ${request}`,
      );
    }

    const verify_url = `http://localhost:4000/auth/verify`;

    const registerUrl = new URL('register', EDGEDB_AUTH_BASE_URL);
    const registerResponse = await fetch(registerUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challenge: pkce.challenge,
        email,
        password,
        provider,
        verify_url,
      }),
    });

    if (!registerResponse.ok) {
      const text = await registerResponse.text();

      throw new BadRequestException(`Error from the auth server: ${text}`);
    }

    /*
    res.writeHead(204, {
      'Set-Cookie': `edgedb-pkce-verifier=${pkce.verifier}; HttpOnly; Path=/; Secure; SameSite=Strict`
    });
    res.end();
    */
    return { verifier: pkce.verifier };
  }

  async callback(request: {
    code?: string;
    error?: string;
    verifier?: string;
  }) {
    const code = request.code;
    if (!code) {
      throw new BadRequestException(
        `OAuth callback is missing 'code'. \
       OAuth provider responded with error: ${request.error}`,
      );
    }

    if (!request.verifier) {
      throw new BadRequestException(
        `Could not find 'verifier' in the cookie store. Is this the \
same user agent/browser that started the authorization flow?`,
      );
    }

    const codeExchangeUrl = new URL('token', EDGEDB_AUTH_BASE_URL);
    codeExchangeUrl.searchParams.set('code', code);
    codeExchangeUrl.searchParams.set('verifier', request.verifier);
    const codeExchangeResponse = await fetch(codeExchangeUrl.href, {
      method: 'GET',
    });
    console.log('codeExchangeResponse', codeExchangeResponse);
    if (!codeExchangeResponse.ok) {
      const text = await codeExchangeResponse.text();
      throw new BadRequestException(`Error from the auth server: ${text}`);
    }

    const { auth_token } = await codeExchangeResponse.json();

    // const redirectUrl = new URL('/', 'http://localhost:3000/');

    return { auth_token };
  }

  async sendPasswordResetEmail(request: { email: string }) {
    const { email } = request;
    const reset_url = `http://localhost:3000/auth/reset-password`;
    const provider = 'builtin::local_emailpassword';
    const pkce = generatePKCE();

    const sendResetUrl = new URL('send-reset-email', EDGEDB_AUTH_BASE_URL);
    const sendResetResponse = await fetch(sendResetUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        provider,
        reset_url,
        challenge: pkce.challenge,
      }),
    });

    if (!sendResetResponse.ok) {
      const text = await sendResetResponse.text();
      throw new BadRequestException(`Error from the auth server: ${text}`);
    }

    const { email_sent } = await sendResetResponse.json();

    return { email_sent };
  }

  async resetPassword(request: {
    reset_token: string;
    password: string;
    verifier?: string;
  }) {
    const { reset_token, password } = request;
    if (!reset_token || !password) {
      throw new BadRequestException(
        `Request body malformed. Expected JSON body with 'reset_token' and 'password' keys, but got: ${request}`,
      );
    }
    const provider = 'builtin::local_emailpassword';
    if (!request.verifier) {
      throw new BadRequestException(
        `Could not find 'verifier' in the cookie store. Is this the same user agent/browser that started the authorization flow?`,
      );
    }
    const resetUrl = new URL('reset-password', EDGEDB_AUTH_BASE_URL);
    const resetResponse = await fetch(resetUrl.href, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reset_token,
        provider,
        password,
      }),
    });
    if (!resetResponse.ok) {
      const text = await resetResponse.text();
      throw new BadRequestException(`Error from the auth server: ${text}`);
    }
    const { code } = await resetResponse.json();
    const tokenUrl = new URL('token', EDGEDB_AUTH_BASE_URL);
    tokenUrl.searchParams.set('code', code);
    tokenUrl.searchParams.set('verifier', request.verifier);
    const tokenResponse = await fetch(tokenUrl.href, {
      method: 'get',
    });
    if (!tokenResponse.ok) {
      const text = await tokenResponse.text();
      throw new BadRequestException(`Error from the auth server: ${text}`);
    }
    const { auth_token } = await tokenResponse.json();
    return { auth_token };
  }

  async getCurrentAccount(request: {
    authToken: string;
  }): Promise<GetCurrentAccountResponse> {
    const { authToken } = request;
    const { success, error } = await parseGRPCResponse(
      this.authGRPCService.getCurrentAccount({ authToken }),
    );
    if (success) {
      return { success };
    } else if (error) {
      if (error.code === AuthServiceErrorCode.INVALID_AUTH_TOKEN) {
        throw new BadRequestException('Invalid authentication token');
      } else if (error.code === AuthServiceErrorCode.UNRECOGNIZED) {
        throw new BadGatewayException('Unrecognized error!');
      }
      throw new BadGatewayException('Unrecognized error!');
      return { error };
    }
    throw new BadGatewayException('Unrecognized error!');
  }
}
