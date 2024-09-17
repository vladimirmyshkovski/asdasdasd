import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PaymentCurrencyService } from './currency.service';
import {
  CreatePaymentCurrencyRequest,
  CreatePaymentCurrencyResponse,
} from '@kvads/proto/dist/target/payment/currency/currency.pb';

@Controller('cms/currencies')
@ApiTags('cms/currencies')
export class PaymentCurrencyController {
  constructor(private readonly currencyService: PaymentCurrencyService) {}

  /**
   * Get currencies

  @Get()
  @ApiResponse({
    description: 'Get currency by id',
    type: GetCurrenciesInput,
  })
  async getCurrencies(
    @Param() request: GetCurrenciesRequest,
  ): Promise<GetCurrenciesResponse> {
    const { success, error } = await this.currencyService.getCurrencies(
      request,
    );
    if (success) {
      return { success };
    }
    throw new BadRequestException();
  }
   */

  /**
   * Create currency
   */
  @Post('')
  @ApiCreatedResponse({
    description: 'Create currency',
    //type: CreatePaymentCurrencyInput,
  })
  async createPaymentCurrency(
    @Body() request: CreatePaymentCurrencyRequest,
  ): Promise<CreatePaymentCurrencyResponse> {
    const { success, error } = await this.currencyService.createPaymentCurrency(
      request,
    );
    if (success) {
      return { success };
    }
    throw new BadRequestException();
  }
}
