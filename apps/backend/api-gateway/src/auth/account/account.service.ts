import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  ACCOUNT_SERVICE_NAME,
  AccountServiceClient,
  AuthServiceErrorCode,
  GetCurrentAccountResponse,
  UpdateAccountResponse,
} from '@proto/auth/account.pb';
import { parseGRPCResponse } from '../../common/helpers';
import {
  ClassLoggerDecorator as Logger,
  getLogger,
} from '@kvads/common-module';
import { withGrpcDeadline } from '../../common/grpc/with-grpc-deadline.helper';

@Logger()
@Injectable()
export class AccountService implements OnModuleInit {
  private readonly logger = getLogger('AccountService');
  private authGRPCService: AccountServiceClient;
  constructor(@Inject(ACCOUNT_SERVICE_NAME) private authClient: ClientGrpc) {}

  onModuleInit() {
    this.authGRPCService = withGrpcDeadline(
      this.authClient.getService<AccountServiceClient>(ACCOUNT_SERVICE_NAME),
    );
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

  async updateAccount(request: {
    name: string;
    avatarUrl?: string;
  }): Promise<UpdateAccountResponse> {
    try {
      const { success, error } = await parseGRPCResponse(
        this.authGRPCService.updateAccount(request),
      );
      if (success) return { success };
      if (error) {
        if (error.code === AuthServiceErrorCode.INVALID_AUTH_TOKEN) {
          throw new BadRequestException('Invalid authentication token');
        } else if (error.code === AuthServiceErrorCode.UNRECOGNIZED) {
          throw new BadGatewayException('Unrecognized error!');
        }
        throw new BadGatewayException('Unrecognized error!');
      }
      throw new BadGatewayException('Unrecognized error!');
    } catch (err) {
      if (err instanceof BadGatewayException) throw err;
      throw new BadGatewayException(
        err instanceof Error ? err.message : 'Unrecognized error!',
      );
    }
  }
}
