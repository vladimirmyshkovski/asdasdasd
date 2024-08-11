import { Controller } from '@nestjs/common';
import { PublicationActionOrderService } from './order.service';
import {
  PublicationActionOrderServiceControllerMethods,
  PublicationActionOrderServiceController,
  CreatePublicationJoinsOrderRequest,
  CreatePublicationJoinsOrderResponse,
  CreatePublicationJoinsOrderExecutionRequest,
  CreatePublicationJoinsOrderExecutionResponse,
  CreatePublicationViewsOrderRequest,
  CreatePublicationViewsOrderResponse,
  CreatePublicationViewsOrderExecutionRequest,
  CreatePublicationViewsOrderExecutionResponse,
  CreatePublicationEmojisOrderRequest,
  CreatePublicationEmojisOrderResponse,
  CreatePublicationEmojisOrderExecutionRequest,
  CreatePublicationEmojisOrderExecutionResponse,
} from '@kvads/proto/dist/target/cms/order/order.pb';

@Controller()
@PublicationActionOrderServiceControllerMethods()
export class PublicationActionOrderController
  implements PublicationActionOrderServiceController
{
  constructor(
    private readonly publicationOrderService: PublicationActionOrderService,
  ) {}

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderRequest,
  ): Promise<CreatePublicationJoinsOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationJoinsOrder(request);
    return { success };
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionRequest,
  ): Promise<CreatePublicationJoinsOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationJoinsOrderExecution(
        request,
      );
    return { success };
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationViewsOrder(request);
    return { success };
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionRequest,
  ): Promise<CreatePublicationViewsOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationViewsOrderExecution(
        request,
      );
    return { success };
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderRequest,
  ): Promise<CreatePublicationEmojisOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationEmojisOrder({
        ...request,
        emoji: '',
      });
    return { success };
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionRequest,
  ): Promise<CreatePublicationEmojisOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationEmojisOrderExecution(
        request,
      );
    return { success };
  }
}
