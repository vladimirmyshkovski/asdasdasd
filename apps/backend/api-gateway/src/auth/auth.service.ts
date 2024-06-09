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
  GetCurrentAccountErrorResponse_ErrorCode,
  GetCurrentAccountResponse,
} from './auth.pb';
import { parseGRPCResponse } from '../common/helpers';

@Injectable()
export class AuthService implements OnModuleInit {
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
      if (
        error.code ===
        GetCurrentAccountErrorResponse_ErrorCode.INVALID_AUTH_TOKEN
      ) {
        throw new BadRequestException('Invalid authentication token');
      } else if (
        error.code === GetCurrentAccountErrorResponse_ErrorCode.UNRECOGNIZED
      ) {
        throw new BadGatewayException('Unrecognized error!');
      }
      throw new BadGatewayException('Unrecognized error!');
      return { error };
    }
    throw new BadGatewayException('Unrecognized error!');
  }
}
