import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { logger } from './currency.logger';
import {
  CURRENCY_SERVICE_NAME,
  CreateCurrencyRequest,
  CreateCurrencyResponse,
  CurrencyServiceClient,
  GetCurrenciesRequest,
  GetCurrenciesResponse,
} from '@kvads/proto/dist/target/cms/currency/currency.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CurrencyService implements OnModuleInit {
  private currencyGRPCService: CurrencyServiceClient;
  private readonly logger = logger;
  constructor(
    @Inject(CURRENCY_SERVICE_NAME) private currencyClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.currencyGRPCService =
      this.currencyClient.getService<CurrencyServiceClient>(
        CURRENCY_SERVICE_NAME,
      );
  }

  async createCurrency(
    request: CreateCurrencyRequest,
  ): Promise<CreateCurrencyResponse> {
    const response = this.currencyGRPCService.createCurrency(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return { success };
    } else if (error) {
      throw Error();
    }
    throw Error();
  }

  async getCurrencies(
    request: GetCurrenciesRequest,
  ): Promise<GetCurrenciesResponse> {
    const response = this.currencyGRPCService.getCurrencies(request);
    const { success, error } = await firstValueFrom(response);
    if (success) {
      return { success };
    } else if (error) {
      throw Error();
    }
    throw Error();
  }
}
