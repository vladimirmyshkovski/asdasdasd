import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { GetBalanceByAccountSuccessResponse } from '@proto/payment/operation/operation.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { logger } from './operation.logger';
import { PaymentOperationService } from './operation.service';
import { BalanceModel, PaymentOperationModel } from './operation.model';

@Logger()
@Resolver(() => PaymentOperationModel)
export class PaymentOperationResolver {
  private readonly logger = logger;

  constructor(private readonly operationService: PaymentOperationService) {}

  @Query(() => BalanceModel)
  @UseGuards(GqlAuthGuard)
  async getBalanceByAccount(
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetBalanceByAccountSuccessResponse> {
    const { account: organizationId } = user;
    const { success } = await this.operationService.getBalanceByAccount({
      organizationId,
    });
    if (success) {
      return {
        ...success,
      };
    }
    throw new GraphQLError('');
  }
}
