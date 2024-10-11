import { Inject, Injectable } from '@nestjs/common';
import type {
  CreatePublicationEmojisOrderArgs,
  CreatePublicationEmojisOrderExecutionArgs,
  CreatePublicationEmojisOrderReturns,
  CreatePublicationJoinsOrderArgs,
  CreatePublicationJoinsOrderExecutionArgs,
  CreatePublicationJoinsOrderExecutionReturns,
  CreatePublicationJoinsOrderReturns,
  CreatePublicationViewsOrderArgs,
  CreatePublicationViewsOrderExecutionArgs,
  CreatePublicationViewsOrderExecutionReturns,
  GetPublicationEmojisOrderByIdArgs,
  GetPublicationEmojisOrderByIdReturns,
  GetPublicationEmojisOrderExecutionByIdArgs,
  GetPublicationEmojisOrderExecutionByIdReturns,
  GetPublicationJoinsOrderByIdArgs,
  GetPublicationJoinsOrderByIdReturns,
  GetPublicationJoinsOrderExecutionByIdArgs,
  GetPublicationJoinsOrderExecutionByIdReturns,
  GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns,
  GetPublicationViewsOrderByIdArgs,
  GetPublicationViewsOrderByIdReturns,
  GetPublicationViewsOrderExecutionByIdArgs,
  GetPublicationViewsOrderExecutionByIdReturns,
  GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  GetPublicationViewsOrdersExecutionByTelegramAppIdReturns,
} from '../../edgeql/queries';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { logger } from './order.logger';

import {
  GetPaymentAmountByIdSuccessResponse,
  PAYMENT_AMOUNT_SERVICE_NAME,
  PaymentAmountServiceController,
} from '@kvads/proto/dist/target/payment/amount/amount.pb';
import {
  GetBalanceByAccountSuccessResponse,
  PAYMENT_OPERATION_SERVICE_NAME,
  PaymentOperationServiceController,
} from '@kvads/proto/dist/target/payment/operation/operation.pb';
import {
  GetTelegramChannelByIdSuccessResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import { PublicationService } from '../publication';
import {
  CreatePaymentOperationRequest,
  CreatePaymentOperationSuccessResponse,
} from '@kvads/proto/dist/target/payment/operation/operation.pb';
import {
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdSuccessResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/dist/target/telegram/app.pb';
import {
  GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse,
} from '@kvads/proto/dist/target/cms/order/order.pb';

@Injectable()
export class PublicationActionOrderService {
  private logger = logger;

  private paymentAmountGRPCService: PaymentAmountServiceController;
  private paymentOperationGRPCService: PaymentOperationServiceController;
  private telegramChannelGRPCService: TelegramChannelServiceController;
  private telegramAppGRPCService: TelegramAppServiceController;

  // private publicationService: PublicationService;

  onModuleInit() {
    this.paymentAmountGRPCService =
      this.paymentAmountClient.getService<PaymentAmountServiceController>(
        PAYMENT_AMOUNT_SERVICE_NAME,
      );
    this.paymentOperationGRPCService =
      this.paymentOperationClient.getService<PaymentOperationServiceController>(
        PAYMENT_OPERATION_SERVICE_NAME,
      );
    this.telegramChannelGRPCService =
      this.telegramChannelClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );
    this.telegramAppGRPCService =
      this.telegramAppClient.getService<TelegramAppServiceController>(
        TELEGRAM_APP_SERVICE_NAME,
      );
  }

  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
    private readonly publicationService: PublicationService,

    @Inject(PAYMENT_AMOUNT_SERVICE_NAME)
    private paymentAmountClient: ClientGrpc,

    @Inject(PAYMENT_OPERATION_SERVICE_NAME)
    private paymentOperationClient: ClientGrpc,

    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramChannelClient: ClientGrpc,

    @Inject(TELEGRAM_APP_SERVICE_NAME)
    private telegramAppClient: ClientGrpc,
  ) {}

  private async getPaymentAmountById(request: {
    id: string;
  }): Promise<GetPaymentAmountByIdSuccessResponse> {
    const { id } = request;
    const paymentAmountResponse =
      this.paymentAmountGRPCService.getPaymentAmountById({
        id,
      });
    if (paymentAmountResponse instanceof Observable) {
      const paymentAmountData = await firstValueFrom(paymentAmountResponse);
      if (paymentAmountData.success) {
        return paymentAmountData.success;
      }
      throw new Error();
    }
    throw new Error();
  }

  private async getBalanceByAccount(request: {
    account: string;
  }): Promise<GetBalanceByAccountSuccessResponse> {
    const { account } = request;
    const response = this.paymentOperationGRPCService.getBalanceByAccount({
      account,
    });
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      console.log('success', success);
      console.log('error', error);
      if (success) {
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  private async getTelegramAppById(
    request: GetTelegramAppByIdRequest,
  ): Promise<GetTelegramAppByIdSuccessResponse> {
    const { id } = request;

    const response = await this.telegramAppGRPCService.getTelegramAppById({
      id,
    });

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      console.log('success', success);
      console.log('error', error);
      if (!error && success) {
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }
  private async getTelegramChannelById(request: {
    id: string;
  }): Promise<GetTelegramChannelByIdSuccessResponse> {
    const { id } = request;
    const response =
      await this.telegramChannelGRPCService.getTelegramChannelById({
        id,
      });

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (!error && success) {
        // const { account } = success;
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  private async createPaymentOperation(
    request: CreatePaymentOperationRequest,
  ): Promise<CreatePaymentOperationSuccessResponse> {
    const response =
      await this.paymentOperationGRPCService.createPaymentOperation(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (!error && success) {
        // const { account } = success;
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    // Get Amount
    const { value, currencyId } = await this.getPaymentAmountById({
      id: request.amountId,
    });
    const amount = Number(value) * request.count;

    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
    });

    // accountData.
    const { account } = await this.getTelegramChannelById({
      id: channelId || '',
    });

    // Get Balance
    const { balance } = await this.getBalanceByAccount({
      account,
    });
    // const balance = paymentBalanceData.balance;

    if (balance >= amount) {
      if (currencyId) {
        const amountResponse =
          await this.paymentAmountGRPCService.createPaymentAmount({
            value: amount,
            currencyId,
          });
        if (amountResponse instanceof Observable) {
          const amountData = await firstValueFrom(amountResponse);
          if (amountData.success) {
            const amountId = amountData.success.id;
            const operation = await this.createPaymentOperation({
              amountId,
              from: account,
              to: account,
            });
            if (operation.id) {
              return this.database.createPublicationJoinsOrder(request);
            }
          }
        }
      }
      throw new Error('Not enought balance');
    }
    throw new Error('Not enought balance');
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return this.database.createPublicationJoinsOrderExecution(request);
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdArgs,
  ): Promise<GetPublicationJoinsOrderByIdReturns> {
    return this.database.getPublicationJoinsOrderById(request);
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdArgs,
  ): Promise<GetPublicationJoinsOrderExecutionByIdReturns> {
    return this.database.getPublicationJoinsOrderExecutionById(request);
  }

  async getPublicationJoinsOrdersExecutionByTelegramAppId(
    request: GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns> {
    return this.database.getPublicationJoinsOrdersExecutionByTelegramAppId(
      request,
    );
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return this.database.createPublicationViewsOrder(request);
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return this.database.createPublicationViewsOrderExecution(request);
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdArgs,
  ): Promise<GetPublicationViewsOrderByIdReturns> {
    return this.database.getPublicationViewsOrderById(request);
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdArgs,
  ): Promise<GetPublicationViewsOrderExecutionByIdReturns> {
    return this.database.getPublicationJoinsOrderExecutionById(request);
  }

  async getPublicationViewsOrdersExecutionByTelegramAppId(
    request: GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationViewsOrdersExecutionByTelegramAppIdReturns> {
    return this.database.getPublicationViewsOrdersExecutionByTelegramAppId(
      request,
    );
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    // Get Amount
    console.log('request', request);
    const { value, currencyId } = await this.getPaymentAmountById({
      id: request.amountId,
    });
    console.log('value', value);
    console.log('currencyId', currencyId);
    const amount = Number(value) * request.count;
    console.log('amount', amount);

    // Get Publication .
    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
    });
    console.log('channelId', channelId);

    // accountData.
    const { account } = await this.getTelegramChannelById({
      id: channelId || '',
    });
    console.log('account', account);

    // Get Balance
    const { balance } = await this.getBalanceByAccount({
      account,
    });
    // const balance = paymentBalanceData.balance;
    console.log('balance', balance);

    if (balance >= amount) {
      if (currencyId) {
        const amountResponse =
          await this.paymentAmountGRPCService.createPaymentAmount({
            value: amount,
            currencyId,
          });
        if (amountResponse instanceof Observable) {
          const amountData = await firstValueFrom(amountResponse);
          if (amountData.success) {
            const amountId = amountData.success.id;
            const operation = await this.createPaymentOperation({
              amountId,
              from: account,
              to: account,
            });
            if (operation.id) {
              return this.database.createPublicationEmojisOrder(request);
            }
          }
        }
      }
      throw new Error('Not enought balance');
    }
    throw new Error('Not enought balance');
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    // Get Order By `orderId`
    const order = await this.getPublicationEmojisOrderById({
      id: request.orderId,
    });
    if (order) {
      // Get Amount by `amountId`
      const { value, currencyId } = await this.getPaymentAmountById({
        id: order.amountId,
      });
      console.log('value', value);
      console.log('currencyId', currencyId);

      // Get Publication
      const { channelId } = await this.publicationService.getPublicationById({
        id: order.publicationId,
      });
      // TODO: Need to handle if channelId does not exist.
      console.log('channelId', channelId);

      // Get Telegram Channel By `channelId`
      const { account } = await this.getTelegramChannelById({
        id: channelId || '',
      });
      console.log('account', account);

      // Get Telegram App By `id`
      console.log('request', request);
      const app = await this.getTelegramAppById({ id: request.telegramAppId });
      console.log('app', app);

      // Get Balance
      const { balance } = await this.getBalanceByAccount({
        account,
      });
      // const balance = paymentBalanceData.balance;
      console.log('balance', balance);

      if (balance >= value) {
        if (currencyId) {
          const amountResponse =
            await this.paymentAmountGRPCService.createPaymentAmount({
              value,
              currencyId,
            });
          if (amountResponse instanceof Observable) {
            const amountData = await firstValueFrom(amountResponse);
            if (amountData.success) {
              const amountId = amountData.success.id;
              const outcomeOperation = await this.createPaymentOperation({
                amountId,
                from: account,
                to: account,
              });
              const incomeOperation = await this.createPaymentOperation({
                amountId,
                from: app.account,
                to: app.account,
              });
              if (outcomeOperation.id && incomeOperation.id) {
                return this.database.createPublicationEmojisOrderExecution(
                  request,
                );
              }
            }
          }
        }
        throw new Error('Not enought balance');
      }
    }
    throw new Error('Not enought balance');
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdArgs,
  ): Promise<GetPublicationEmojisOrderByIdReturns> {
    return this.database.getPublicationEmojisOrderById(request);
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return this.database.getPublicationEmojisOrderExecutionById(request);
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest,
  ): Promise<GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse> {
    const executions =
      await this.database.getPublicationEmojisOrderExecutionsByTelegramAppId(
        request,
      );
    return { success: { executions } };
  }
}
