import { Controller } from '@nestjs/common';
import {
  CreateCurrencyRequest,
  CreateCurrencyResponse,
  CurrencyServiceController,
  CurrencyServiceControllerMethods,
  GetCurrenciesRequest,
  GetCurrenciesResponse,
} from '@kvads/proto/dist/target/cms/currency/currency.pb';
import { CurrencyService } from './currency.service';

@Controller()
@CurrencyServiceControllerMethods()
export class CurrencyController implements CurrencyServiceController {
  constructor(private readonly currencyService: CurrencyService) {}

  async createCurrency(
    request: CreateCurrencyRequest,
  ): Promise<CreateCurrencyResponse> {
    const success = await this.currencyService.createCurrency(request);
    if (success) {
      return { success };
    }
    throw Error();
  }

  async getCurrencies(
    request: GetCurrenciesRequest,
  ): Promise<GetCurrenciesResponse> {
    const currencies = await this.currencyService.getCurrencies(request);
    if (currencies) {
      return { success: { currencies } };
    }
    throw Error();
  }
}
