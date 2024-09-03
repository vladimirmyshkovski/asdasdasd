import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrencyService } from './currency.service';
import {
  CreateCurrencyRequest,
  CreateCurrencyResponse,
  GetCurrenciesRequest,
  GetCurrenciesResponse,
} from '@kvads/proto/dist/target/cms/currency/currency.pb';
import { CreateCurrencyInput, GetCurrenciesInput } from './currency.model';

@Controller('cms/currencies')
@ApiTags('cms/currencies')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  /**
   * Get currencies
   */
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

  /**
   * Create currency
   */
  @Post('')
  @ApiCreatedResponse({
    description: 'Create currency',
    type: CreateCurrencyInput,
  })
  async createCurrency(
    @Body() request: CreateCurrencyRequest,
  ): Promise<CreateCurrencyResponse> {
    const { success, error } = await this.currencyService.createCurrency(
      request,
    );
    if (success) {
      return { success };
    }
    throw new BadRequestException();
  }
}
