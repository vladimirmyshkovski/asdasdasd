import { Controller } from '@nestjs/common';
import { PublicationActionOrderService } from './order.service';
import {
  CreatePublicationEmojisOrderArgs,
  CreatePublicationEmojisOrderExecutionArgs,
  CreatePublicationEmojisOrderExecutionReturns,
  CreatePublicationEmojisOrderReturns,
  CreatePublicationJoinsOrderArgs,
  CreatePublicationJoinsOrderExecutionArgs,
  CreatePublicationJoinsOrderExecutionReturns,
  CreatePublicationJoinsOrderReturns,
  CreatePublicationViewsOrderArgs,
  CreatePublicationViewsOrderExecutionArgs,
  CreatePublicationViewsOrderExecutionReturns,
  CreatePublicationViewsOrderReturns,
} from '../../edgeql/queries';

@Controller()
export class PublicationActionOrderController {
  constructor(
    private readonly publicationOrderService: PublicationActionOrderService,
  ) {}

  async createPublicationActionOrder(
    request:
      | CreatePublicationEmojisOrderArgs
      | CreatePublicationViewsOrderArgs
      | CreatePublicationJoinsOrderArgs,
  ): Promise<
    | CreatePublicationEmojisOrderReturns
    | CreatePublicationViewsOrderReturns
    | CreatePublicationJoinsOrderReturns
  > {
    throw new Error();
  }

  async createPublicationActionOrderExecution(
    request:
      | CreatePublicationEmojisOrderExecutionArgs
      | CreatePublicationViewsOrderExecutionArgs
      | CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<
    | CreatePublicationEmojisOrderExecutionReturns
    | CreatePublicationViewsOrderExecutionReturns
    | CreatePublicationJoinsOrderExecutionReturns
  > {
    throw new Error();
  }
}
