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
} from '@proto/auth/account.pb';
import { parseGRPCResponse } from '../../common/helpers';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { logger } from '../auth.logger';

@Logger()
@Injectable()
export class AccountService implements OnModuleInit {
  private readonly logger = logger;
  private authGRPCService: AccountServiceClient;
  constructor(@Inject(ACCOUNT_SERVICE_NAME) private authClient: ClientGrpc) {}

  onModuleInit() {
    this.authGRPCService =
      this.authClient.getService<AccountServiceClient>(ACCOUNT_SERVICE_NAME);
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
