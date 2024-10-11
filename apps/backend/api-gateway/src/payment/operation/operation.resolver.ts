import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { logger } from './operation.logger';
import { PaymentOperationService } from './operation.service';
import { BalanceModel, PaymentOperationModel } from './operation.model';
import { GetBalanceByAccountSuccessResponse } from '@kvads/proto/dist/target/payment/operation/operation.pb';

@Resolver(() => PaymentOperationModel)
export class PaymentOperationResolver {
  private readonly logger = logger;

  constructor(private readonly operationService: PaymentOperationService) {}

  @Query(() => BalanceModel)
  @UseGuards(GqlAuthGuard)
  async getBalanceByAccount(
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetBalanceByAccountSuccessResponse> {
    const { account } = user;
    const { success } = await this.operationService.getBalanceByAccount({
      account,
    });
    if (success) {
      return {
        ...success,
      };
    }
    throw new GraphQLError('');
  }
}
