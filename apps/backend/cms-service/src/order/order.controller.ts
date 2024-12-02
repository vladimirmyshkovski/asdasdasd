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
  GetPublicationViewsOrderByIdRequest,
  GetPublicationViewsOrderByIdResponse,
  GetPublicationViewsOrderExecutionByIdRequest,
  GetPublicationViewsOrderExecutionByIdResponse,
  GetPublicationJoinsOrderByIdRequest,
  GetPublicationJoinsOrderByIdResponse,
  GetPublicationJoinsOrderExecutionByIdRequest,
  GetPublicationJoinsOrderExecutionByIdResponse,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse,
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
      await this.publicationOrderService.createPublicationJoinsOrder({
        ...request,
      });
    return { success };
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionRequest,
  ): Promise<CreatePublicationJoinsOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationJoinsOrderExecution({
        ...request,
        // priceId: '9ec6c5e9-36a2-4c31-8e92-2474c43aa750', // заглушка для price
      });
    return { success };
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdRequest,
  ): Promise<GetPublicationJoinsOrderByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationJoinsOrderById({
        ...request,
      });
    if (success) {
      return {
        success: { ...success, expireDate: String(success.expireDate) },
      };
    }
    throw new Error();
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdRequest,
  ): Promise<GetPublicationJoinsOrderExecutionByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationJoinsOrderExecutionById({
        ...request,
      });
    if (success) {
      const orderId = success?.orderId?.toString() || '';
      if (success) {
        return { success: { ...success, orderId } };
      }
    }
    throw new Error();
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationViewsOrder({
        ...request,
      });
    return { success };
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionRequest,
  ): Promise<CreatePublicationViewsOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationViewsOrderExecution({
        ...request,
      });
    return { success };
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdRequest,
  ): Promise<GetPublicationViewsOrderByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationViewsOrderById({
        ...request,
      });
    if (success) {
      return {
        success: { ...success, expireDate: String(success.expireDate) },
      };
    }
    throw new Error();
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdRequest,
  ): Promise<GetPublicationViewsOrderExecutionByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationViewsOrderExecutionById({
        ...request,
      });
    if (success) {
      const orderId = success?.orderId?.toString() || '';
      if (success) {
        return { success: { ...success, orderId } };
      }
    }
    throw new Error();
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
        success: { ...success, expireDate: String(success.expireDate) },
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
    const orderId = success?.orderId?.toString() || '';
    if (success) {
      return { success: { ...success, orderId } };
    }
    throw new Error();
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse> {
    const { success } =
      await this.publicationOrderService.getPublicationEmojisOrderExecutionsByTelegramAppId(
        {
          ...request,
        },
      );
    if (success) {
      return { success: { executions: success.executions } };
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
      await this.publicationOrderService.createPublicationEmojisOrderExecution({
        ...request,
        // priceId: '9ec6c5e9-36a2-4c31-8e92-2474c43aa750', // заглушка для price
      });
    return { success };
  }
}
