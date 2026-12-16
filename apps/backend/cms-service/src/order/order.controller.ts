import { Controller } from '@nestjs/common';
import { PublicationActionOrderService } from './order.service';
import {
  OrderActor,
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
  GetPublicationEmojisOrderExecutionByIdSuccessResponse,
  GetPublicationViewsOrderByIdRequest,
  GetPublicationViewsOrderByIdResponse,
  GetPublicationViewsOrderExecutionByIdRequest,
  GetPublicationViewsOrderExecutionByIdResponse,
  GetPublicationJoinsOrderByIdRequest,
  GetPublicationJoinsOrderByIdResponse,
  GetPublicationJoinsOrderExecutionByIdRequest,
  GetPublicationJoinsOrderExecutionByIdResponse,
  GetPublicationEmojisOrderExecutionsByActorRequest,
  GetPublicationEmojisOrderExecutionsByActorResponse,
  PublicationActionOrderServiceErrorCode,
  UpdatePublicationOrderRequest,
  UpdatePublicationOrderResponse,
  CancelPublicationOrderRequest,
  CancelPublicationOrderResponse,
  UpdatePublicationOrderExecutionRequest,
  UpdatePublicationOrderExecutionResponse,
  CancelPublicationOrderExecutionRequest,
  CancelPublicationOrderExecutionResponse,
} from '@kvads/proto/target/cms/order/order.pb';
import { CmsServiceError } from '@kvads/common-module';
import { requireOrganizationId } from '../common/require-organization-id';

function actorToTelegramAppId(actor: OrderActor | undefined): string {
  if (!actor?.actorId) {
    throw new Error('actor.actorId is required for telegramAppId conversion');
  }
  return actor.actorId;
}

function telegramAppIdToActor(
  telegramAppId: string | null | undefined,
): OrderActor | undefined {
  if (!telegramAppId) return undefined;
  return { platform: 'Telegram', actorId: telegramAppId };
}

function toOrderErrorResponse(
  err: unknown,
  notFoundCode: PublicationActionOrderServiceErrorCode,
): { code: PublicationActionOrderServiceErrorCode; message: string } {
  if (err instanceof CmsServiceError) {
    switch (err.code) {
      case 'DOES_NOT_EXIST':
        return { code: notFoundCode, message: err.message };
      case 'INVALID_STATUS':
        return {
          code: PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_INVALID_STATE,
          message: err.message,
        };
      case 'INVALID_START_DATE':
      case 'INVALID_END_DATE':
      case 'INVALID_ID':
        return {
          code: PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_INVALID_INPUT,
          message: err.message,
        };
      default:
        return {
          code: PublicationActionOrderServiceErrorCode.UNRECOGNIZED,
          message: err.message,
        };
    }
  }
  if (err instanceof Error) {
    return {
      code: PublicationActionOrderServiceErrorCode.UNRECOGNIZED,
      message: err.message,
    };
  }
  return {
    code: PublicationActionOrderServiceErrorCode.UNRECOGNIZED,
    message: 'Internal error',
  };
}

@Controller()
@PublicationActionOrderServiceControllerMethods()
export class PublicationActionOrderController implements PublicationActionOrderServiceController {
  constructor(
    private readonly publicationOrderService: PublicationActionOrderService,
  ) {}

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderRequest,
  ): Promise<CreatePublicationJoinsOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationJoinsOrder({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    return { success };
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionRequest,
  ): Promise<CreatePublicationJoinsOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationJoinsOrderExecution({
        orderId: request.orderId,
        telegramAppId: actorToTelegramAppId(request.actor),
        organizationId: request.organizationId ?? '',
        startDate: request.startDate,
        endDate: request.endDate,
      });
    return { success };
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdRequest,
  ): Promise<GetPublicationJoinsOrderByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationJoinsOrderById({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    if (success) {
      return {
        success: { ...success, expireDate: String(success.expireDate) },
      };
    }
    return {};
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdRequest,
  ): Promise<GetPublicationJoinsOrderExecutionByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationJoinsOrderExecutionById({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    if (success) {
      const orderId = success?.orderId?.toString() || '';
      if (success) {
        return {
          success: {
            id: success.id,
            orderId,
            actor: telegramAppIdToActor(success.actor?.actorId),
            startDate: success.startDate,
            endDate: success.endDate,
            status: success.status,
          },
        };
      }
    }
    return {};
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderRequest,
  ): Promise<CreatePublicationViewsOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationViewsOrder({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    return { success };
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionRequest,
  ): Promise<CreatePublicationViewsOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationViewsOrderExecution({
        orderId: request.orderId,
        telegramAppId: actorToTelegramAppId(request.actor),
        organizationId: request.organizationId ?? '',
        startDate: request.startDate,
        endDate: request.endDate,
      });
    return { success };
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdRequest,
  ): Promise<GetPublicationViewsOrderByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationViewsOrderById({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    if (success) {
      return {
        success: { ...success, expireDate: String(success.expireDate) },
      };
    }
    return {};
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdRequest,
  ): Promise<GetPublicationViewsOrderExecutionByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationViewsOrderExecutionById({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    if (success) {
      const orderId = success?.orderId?.toString() || '';
      if (success) {
        return {
          success: {
            id: success.id,
            orderId,
            actor: telegramAppIdToActor(success.actor?.actorId),
            startDate: success.startDate,
            endDate: success.endDate,
            status: success.status,
          },
        };
      }
    }
    return {};
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdRequest,
  ): Promise<GetPublicationEmojisOrderByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationEmojisOrderById({
        ...request,
        organizationId: requireOrganizationId(request),
      });
    if (success) {
      return {
        success: { ...success, expireDate: String(success.expireDate) },
      };
    }
    return {};
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionByIdResponse> {
    const success =
      await this.publicationOrderService.getPublicationEmojisOrderExecutionById(
        {
          ...request,
          organizationId: requireOrganizationId(request),
        },
      );
    const orderId = success?.orderId?.toString() || '';
    if (success) {
      return {
        success: {
          id: success.id,
          orderId,
          actor: telegramAppIdToActor(success.actor?.actorId),
          startDate: success.startDate,
          endDate: success.endDate,
          status: success.status,
        },
      };
    }
    return {};
  }

  async getPublicationEmojisOrderExecutionsByActor(
    request: GetPublicationEmojisOrderExecutionsByActorRequest,
  ): Promise<GetPublicationEmojisOrderExecutionsByActorResponse> {
    const { success } =
      await this.publicationOrderService.getPublicationEmojisOrderExecutionsByTelegramAppId(
        {
          telegramAppId: actorToTelegramAppId(request.actor),
          organizationId: request.organizationId ?? '',
        },
      );
    if (success) {
      return {
        success: {
          executions: success.executions.map(
            (e: GetPublicationEmojisOrderExecutionByIdSuccessResponse) => ({
              id: e.id,
              orderId: e.orderId?.toString() || '',
              actor: telegramAppIdToActor(e.actor?.actorId),
              startDate: e.startDate,
              endDate: e.endDate,
              status: e.status,
            }),
          ),
        },
      };
    }
    return {};
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderRequest,
  ): Promise<CreatePublicationEmojisOrderResponse> {
    const success =
      await this.publicationOrderService.createPublicationEmojisOrder({
        ...request,
        organizationId: requireOrganizationId(request),
        emoji: request.emoji?.emoji as string,
      });
    return { success };
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionRequest,
  ): Promise<CreatePublicationEmojisOrderExecutionResponse> {
    const success =
      await this.publicationOrderService.createPublicationEmojisOrderExecution({
        orderId: request.orderId,
        telegramAppId: actorToTelegramAppId(request.actor),
        organizationId: request.organizationId ?? '',
        startDate: request.startDate,
        endDate: request.endDate,
      });
    return { success };
  }

  async updatePublicationOrder(
    request: UpdatePublicationOrderRequest,
  ): Promise<UpdatePublicationOrderResponse> {
    try {
      const success = await this.publicationOrderService.updatePublicationOrder(
        {
          ...request,
          organizationId: requireOrganizationId(request),
        },
      );
      return { success };
    } catch (err) {
      return {
        error: toOrderErrorResponse(
          err,
          PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_DOES_NOT_EXIST,
        ),
      };
    }
  }

  async cancelPublicationOrder(
    request: CancelPublicationOrderRequest,
  ): Promise<CancelPublicationOrderResponse> {
    try {
      const success = await this.publicationOrderService.cancelPublicationOrder(
        {
          ...request,
          organizationId: requireOrganizationId(request),
        },
      );
      return { success };
    } catch (err) {
      return {
        error: toOrderErrorResponse(
          err,
          PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_DOES_NOT_EXIST,
        ),
      };
    }
  }

  async updatePublicationOrderExecution(
    request: UpdatePublicationOrderExecutionRequest,
  ): Promise<UpdatePublicationOrderExecutionResponse> {
    try {
      const success =
        await this.publicationOrderService.updatePublicationOrderExecution({
          ...request,
          organizationId: requireOrganizationId(request),
        });
      return { success };
    } catch (err) {
      return {
        error: toOrderErrorResponse(
          err,
          PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_EXECUTION_DOES_NOT_EXIST,
        ),
      };
    }
  }

  async cancelPublicationOrderExecution(
    request: CancelPublicationOrderExecutionRequest,
  ): Promise<CancelPublicationOrderExecutionResponse> {
    try {
      const success =
        await this.publicationOrderService.cancelPublicationOrderExecution({
          ...request,
          organizationId: requireOrganizationId(request),
        });
      return { success };
    } catch (err) {
      return {
        error: toOrderErrorResponse(
          err,
          PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_EXECUTION_DOES_NOT_EXIST,
        ),
      };
    }
  }
}
