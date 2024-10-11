import {
  GetBalanceByAccountResponse,
  GetPaymentOperationsByAccountRequest,
  PAYMENT_OPERATION_SERVICE_NAME,
  PaymentOperationServiceController,
} from '@kvads/proto/dist/target/payment/operation/operation.pb';
import {
  Inject,
  Injectable,
  LoggerService,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { parseGRPCResponse } from '../../common/helpers';
import { logger } from './operation.logger';
import { ClassLoggerDecorator as Logger } from '../../common/decorators';

@Logger()
@Injectable()
export class PaymentOperationService implements OnModuleInit {
  private readonly logger: LoggerService = logger;
  private paymentOperationGrpcService: PaymentOperationServiceController;
  constructor(
    @Inject(PAYMENT_OPERATION_SERVICE_NAME)
    private paymentOperationGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.paymentOperationGrpcService =
      this.paymentOperationGrpcClient.getService<PaymentOperationServiceController>(
        PAYMENT_OPERATION_SERVICE_NAME,
      );
  }

  async getBalanceByAccount(
    request: GetPaymentOperationsByAccountRequest,
  ): Promise<GetBalanceByAccountResponse> {
    const { success, error } = await parseGRPCResponse(
      this.paymentOperationGrpcService.getBalanceByAccount(request),
    );
    return { success, error };
  }
}
