import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PaymentAmountService } from './amount.service';
import {
  CreatePaymentAmountRequest,
  CreatePaymentAmountResponse,
} from '@kvads/proto/dist/target/payment/amount/amount.pb';

@Controller('cms/currencies')
@ApiTags('cms/currencies')
export class PaymentAmountController {
  constructor(private readonly amountService: PaymentAmountService) {}

  /**
   * Get currencies

  @Get()
  @ApiResponse({
    description: 'Get amount by id',
    type: GetCurrenciesInput,
  })
  async getCurrencies(
    @Param() request: GetCurrenciesRequest,
  ): Promise<GetCurrenciesResponse> {
    const { success, error } = await this.amountService.getCurrencies(
      request,
    );
    if (success) {
      return { success };
    }
    throw new BadRequestException();
  }
   */

  /**
   * Create amount
   */
  @Post('')
  @ApiCreatedResponse({
    description: 'Create amount',
    //type: CreatePaymentAmountInput,
  })
  async createPaymentAmount(
    @Body() request: CreatePaymentAmountRequest,
  ): Promise<CreatePaymentAmountResponse> {
    const { success, error } = await this.amountService.createPaymentAmount(
      request,
    );
    if (success) {
      return { success };
    }
    throw new BadRequestException();
  }
}
