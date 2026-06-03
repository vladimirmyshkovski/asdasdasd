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
} from '@proto/auth/auth.pb';
import { parseGRPCResponse } from '../common/helpers';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { logger } from './auth.logger';

/**
 * Generate a random Base64 url-encoded string, and derive a "challenge"
 * string from that string to use as proof that the request for a token
 * later is made from the same user agent that made the original request.
 *
 * NOTE: PKCE flow is now handled by the Astro backend (apps/frontend/app)
 * talking directly to EdgeDB's built-in auth UI. This helper is kept here
 * for backwards compatibility but is not used by the GraphQL API anymore.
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
