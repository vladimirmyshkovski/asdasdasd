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
  GetPublicationEmojisOrderByIdRequest,
  GetPublicationEmojisOrderByIdResponse,
  GetPublicationEmojisOrderExecutionByIdRequest,
  GetPublicationEmojisOrderExecutionByIdResponse,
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
    console.log('request in createPublicationEmojisOrder', request);
    const success =
      await this.publicationOrderService.createPublicationJoinsOrder(request);
    console.log('success in createPublicationEmojisOrder', success);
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

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdRequest,
  ): Promise<GetPublicationEmojisOrderByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationEmojisOrderById({
        ...request,
      });
    if (success) {
      return {
        success,
      };
    }
    throw new Error();
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationEmojisOrderExecutionById(
        {
          ...request,
        },
      );
    if (success) {
      return { success };
    }
    throw new Error();
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderRequest,
  ): Promise<CreatePublicationEmojisOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationEmojisOrder({
        ...request,
        emoji: request.emoji?.emoji as string,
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
