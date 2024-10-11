import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { logger } from './amount.logger';
import {
  CreatePaymentAmountRequest,
  CreatePaymentAmountResponse,
  GetPaymentAmountByIdRequest,
  GetPaymentAmountByIdResponse,
  PAYMENT_AMOUNT_SERVICE_NAME,
  PaymentAmountServiceClient,
} from '@kvads/proto/dist/target/payment/amount/amount.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ClassLoggerDecorator as Logger } from '../../common/decorators';

@Logger()
@Injectable()
export class PaymentAmountService implements OnModuleInit {
  private paymentAmountGRPCService: PaymentAmountServiceClient;
  private readonly logger = logger;
  constructor(
    @Inject(PAYMENT_AMOUNT_SERVICE_NAME)
    private paymentAmountClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.paymentAmountGRPCService =
      this.paymentAmountClient.getService<PaymentAmountServiceClient>(
        PAYMENT_AMOUNT_SERVICE_NAME,
      );
  }

  async createPaymentAmount(
    request: CreatePaymentAmountRequest,
  ): Promise<CreatePaymentAmountResponse> {
    const response = this.paymentAmountGRPCService.createPaymentAmount(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return { success };
    } else if (error) {
      throw Error();
    }
    throw Error();
  }

  async getPaymentAmountById(
    request: GetPaymentAmountByIdRequest,
  ): Promise<GetPaymentAmountByIdResponse> {
    const response =
      this.paymentAmountGRPCService.getPaymentAmountById(request);
    const { success } = await firstValueFrom(response);
    console.log('success  in getPaymentAmountById', success);
    return { success };
  }
}
