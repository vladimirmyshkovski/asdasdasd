import { Resolver, Args, Mutation } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { logger } from './amount.logger';
import { PaymentAmountService } from './amount.service';
import { CreatePaymentAmountInput, PaymentAmountModel } from './amount.model';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { ClassLoggerDecorator as Logger } from '../../common/decorators';

@Resolver(() => PaymentAmountModel)
@Logger()
export class PaymentAmountResolver {
  private readonly logger = logger;

  constructor(private readonly amountService: PaymentAmountService) {}

  @Mutation((returns) => PaymentAmountModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentAmount(
    @Args('createPaymentAmountData') input: CreatePaymentAmountInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.amountService.createPaymentAmount(input);
  }
}
