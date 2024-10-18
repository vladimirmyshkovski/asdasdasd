import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { logger } from './currency.logger';
import {
  CreatePaymentCurrencyRequest,
  CreatePaymentCurrencyResponse,
  GetPaymentCurrenciesRequest,
  GetPaymentCurrenciesResponse,
  GetPaymentCurrencyByIdRequest,
  GetPaymentCurrencyByIdResponse,
  PAYMENT_CURRENCY_SERVICE_NAME,
  PaymentCurrencyServiceClient,
} from '@kvads/proto/dist/target/payment/currency/currency.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Injectable()
export class PaymentCurrencyService implements OnModuleInit {
  private paymentCurrencyGRPCService: PaymentCurrencyServiceClient;
  private readonly logger = logger;
  constructor(
    @Inject(PAYMENT_CURRENCY_SERVICE_NAME)
    private paymentCurrencyClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.paymentCurrencyGRPCService =
      this.paymentCurrencyClient.getService<PaymentCurrencyServiceClient>(
        PAYMENT_CURRENCY_SERVICE_NAME,
      );
  }

  async createPaymentCurrency(
    request: CreatePaymentCurrencyRequest,
  ): Promise<CreatePaymentCurrencyResponse> {
    const response =
      this.paymentCurrencyGRPCService.createPaymentCurrency(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return { success };
    } else if (error) {
      throw Error();
    }
    throw Error();
  }

  async getPaymentCurrencies(
    request: GetPaymentCurrenciesRequest,
  ): Promise<GetPaymentCurrenciesResponse> {
    const response =
      this.paymentCurrencyGRPCService.getPaymentCurrencies(request);
    const { success, error } = await firstValueFrom(response);
    console.log('success in getPaymentCurrencies Service', success);
    if (success) {
      return { success };
    } else if (error) {
      throw Error();
    }
    throw Error();
  }

  async getPaymentCurrencyById(
    request: GetPaymentCurrencyByIdRequest,
  ): Promise<GetPaymentCurrencyByIdResponse> {
    const response =
      this.paymentCurrencyGRPCService.getPaymentCurrencyById(request);
    const { success, error } = await firstValueFrom(response);
    console.log('success in getPaymentCurrencyById', success);
    if (success) {
      return { success };
    } else if (error) {
      throw Error();
    }
    throw Error();
  }
}
