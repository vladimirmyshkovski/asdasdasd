import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { logger } from './amount.logger';
import { PaymentAmountService } from './amount.service';
import { CreatePaymentAmountInput, PaymentAmountModel } from './amount.model';
import { GqlAuthGuard } from '../../auth';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Resolver(() => PaymentAmountModel)
export class PaymentAmountResolver {
  private readonly logger = logger;

  constructor(private readonly amountService: PaymentAmountService) {}

  @Mutation(() => PaymentAmountModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentAmount(
    @Args('createPaymentAmountData') input: CreatePaymentAmountInput,
  ) {
    return await this.amountService.createPaymentAmount(input);
  }
}
