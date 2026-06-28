import {
  GetPaymentAmountByIdSuccessResponse,
  PAYMENT_AMOUNT_SERVICE_NAME,
  PaymentAmountServiceController,
} from '@kvads/proto/target/payment/amount/amount.pb';
import {
  CreatePaymentOperationRequest,
  CreatePaymentOperationSuccessResponse,
  GetBalanceByAccountSuccessResponse,
  PAYMENT_OPERATION_SERVICE_NAME,
  PaymentOperationServiceController,
} from '@kvads/proto/target/payment/operation/operation.pb';
import {
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdSuccessResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/target/telegram/app.pb';
import {
  CheckReactionResponse,
  GetTelegramChannelByIdSuccessResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
} from '@kvads/proto/target/telegram/channel.pb';
import {
  TELEGRAM_POST_SERVICE_NAME,
  TelegramPostServiceController,
} from '@kvads/proto/target/telegram/post.pb';
import { Inject, Injectable } from '@nestjs/common';
import {
  GetPublicationEmojisOrderExecutionByIdSuccessResponse,
  GetPublicationEmojisOrderExecutionsByActorResponse,
} from '@kvads/proto/target/cms/order/order.pb';

function nullToUndefined<T>(obj: T): T {
  return JSON.parse(
    JSON.stringify(obj, (_k, v) => (v === null ? undefined : v)),
  );
}
import { ClientGrpc } from '@nestjs/microservices';
import { SchedulerRegistry } from '@nestjs/schedule';
import { firstValueFrom, Observable } from 'rxjs';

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
  GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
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
  GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
} from '@edgeql/queries';
import { PublicationService } from '../publication';

import { logger } from './order.logger';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { fromEdgedbDatetoUTC } from '../common/helpers';

@Injectable()
export class PublicationActionOrderService {
  private logger = logger;
  private paymentAmountGRPCService: PaymentAmountServiceController;
  private paymentOperationGRPCService: PaymentOperationServiceController;
  private telegramChannelGRPCService: TelegramChannelServiceController;
  private telegramAppGRPCService: TelegramAppServiceController;
  private telegramPostGRPCService: TelegramPostServiceController;

  // private publicationService: PublicationService;

  async onModuleInit() {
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
    this.telegramPostGRPCService =
      this.telegramPostClient.getService<TelegramPostServiceController>(
        TELEGRAM_POST_SERVICE_NAME,
      );
    //await this.initResendersOnExistingtelegramAppIds();
  }

  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
    private readonly publicationService: PublicationService,
    private schedulerRegistry: SchedulerRegistry,

    @Inject(PAYMENT_AMOUNT_SERVICE_NAME)
    private paymentAmountClient: ClientGrpc,

    @Inject(PAYMENT_OPERATION_SERVICE_NAME)
    private paymentOperationClient: ClientGrpc,

    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramChannelClient: ClientGrpc,

    @Inject(TELEGRAM_APP_SERVICE_NAME) private telegramAppClient: ClientGrpc,
    @Inject(TELEGRAM_POST_SERVICE_NAME) private telegramPostClient: ClientGrpc,
  ) {}
  addResender(telegramAppId: string) {
    //const oldJob = this.schedulerRegistry.getCronJob(telegramAppId);
    const interval = setInterval(async () => {
      await this.checkUserOrderExecutions(telegramAppId);
    }, 5000);
    this.schedulerRegistry.addInterval(telegramAppId, interval);
    // const job = new CronJob(CronExpression.EVERY_5_SECONDS, async () => {
    //   await this.checkUserOrderExecutions(telegramAppId);
    // });

    //this.schedulerRegistry.addCronJob(telegramAppId, job);
    //job.start();
  }

  private async initResendersOnExistingtelegramAppIds() {
    const usersResp = await this.telegramAppGRPCService.getAllTelegramAppIds(
      {},
    );
    if (usersResp instanceof Observable) {
      const users = await firstValueFrom(usersResp);
      if (users.success) {
        for (const _appId of users.success.appIds) {
          try {
            //this.addResender(appId);
          } catch (e) {
            console.log('onModuleInit.addResender::', e.message);
          }
        }
      }
    }
  }

  private async getEmojisList(): Promise<string[]> {
    const emojisResp = await this.telegramChannelGRPCService.getEmojisList({});
    if (emojisResp instanceof Observable) {
      const emojisList = await firstValueFrom(emojisResp);
      return emojisList.emojis;
    }
    throw new Error('getEmojisList::internal error');
  }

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
    organizationId: string;
  }): Promise<GetBalanceByAccountSuccessResponse> {
    const { organizationId } = request;
    const response = this.paymentOperationGRPCService.getBalanceByAccount({
      organizationId,
    });
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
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
    const { organizationId } = await this.getTelegramChannelById({
      id: channelId || '',
    });

    // Get Balance
    const { balance } = await this.getBalanceByAccount({
      organizationId,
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
              from: organizationId,
              to: organizationId,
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
    const { value, currencyId } = await this.getPaymentAmountById({
      id: request.amountId,
    });
    const amount = Number(value) * request.count;
    // Get Publication .
    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
    });

    // accountData.
    const { organizationId } = await this.getTelegramChannelById({
      id: channelId || '',
    });

    // Get Balance
    const { balance } = await this.getBalanceByAccount({
      organizationId,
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
              from: organizationId,
              to: organizationId,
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
      const { channelId, postId } =
        await this.publicationService.getPublicationById({
          id: order.publicationId,
        });

      if (!channelId) {
        throw new Error(
          'createPublicationEmojisOrderExecution::channels not added',
        );
      }

      if (!postId) {
        throw new Error(
          'createPublicationEmojisOrderExecution::publication has no posts',
        );
      }

      // Get Telegram Channel By `channelId`
      const { organizationId } = await this.getTelegramChannelById({
        id: channelId || '',
      });
      console.log('organizationId', organizationId);

      // Get Telegram App By `id`
      console.log('request', request);
      const app = await this.getTelegramAppById({ id: request.telegramAppId });
      console.log('app', app);

      // Get Balance
      const { balance } = await this.getBalanceByAccount({
        organizationId,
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
              const resp = await this.telegramChannelGRPCService.sendReaction({
                postId,
                emoji: order.emoji.emoji,
              });
              if (resp instanceof Observable) {
                await firstValueFrom(resp);
                this.addResender(request.telegramAppId);
              } else throw new Error('UNRECOGNIZED');
              const amountId = amountData.success.id;
              const outcomeOperation = await this.createPaymentOperation({
                amountId,
                from: organizationId,
                to: organizationId,
              });
              const incomeOperation = await this.createPaymentOperation({
                amountId,
                from: app.organizationId,
                to: app.organizationId,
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
    // if (
    //   await this.hasUserExecutedOrder({
    //     telegramAppId: request.telegramAppId,
    //     orderId: request.orderId,
    //   })
    // )
    //   throw new Error(
    //     'createPublicationEmojisOrderExecution::execution for this user exist',
    //   );
    /////////////////////////////////////////////////////////////////////////////////////
    /*
    const order = await this.getPublicationEmojisOrderById({
      id: request.orderId,
    });
    if (!order) {
      throw new Error('createPublicationEmojisOrderExecution::order not exist');
    }
    const publbication = await this.publicationService.getPublicationById({
      id: order.publicationId,
    });

    const channelId = publbication.channelId;
    if (!channelId) {
      throw new Error(
        'createPublicationEmojisOrderExecution::channels not added',
      );
    }

    const postId = publbication.postId;
    if (!postId) {
      throw new Error(
        'createPublicationEmojisOrderExecution::publication has no posts',
      );
    }

    const resp = await this.telegramChannelGRPCService.sendReaction({
      postId,
      emoji: order.emoji.emoji,
    });
    if (resp instanceof Observable) {
      const respValue = await firstValueFrom(resp);
      this.addResender(request.telegramAppId);
      return this.database.createPublicationEmojisOrderExecution(request);
    } else throw new Error('UNRECOGNIZED');
    */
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
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionsByActorResponse> {
    const executions =
      await this.database.getPublicationEmojisOrderExecutionsByTelegramAppId(
        request,
      );
    return {
      success: {
        executions: nullToUndefined(
          executions,
        ) as GetPublicationEmojisOrderExecutionByIdSuccessResponse[],
      },
    };
  }
  async hasUserExecutedOrder(
    request: GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  ): Promise<boolean> {
    const resp =
      await this.database.getPublicationEmojisOrderExecutionByOrderAndApp(
        request,
      );
    if (!resp) return false;
    else return true;
  }

  async isOrderedPostReactedByUser(
    postId: string,
    emoji: string,
  ): Promise<boolean> {
    const resp = await this.telegramChannelGRPCService.checkReaction({
      postId,
      emoji,
    });
    let checkResult: CheckReactionResponse;
    if (resp instanceof Observable) {
      checkResult = await firstValueFrom(resp);
    } else {
      checkResult = resp;
    }
    if (!checkResult.success) {
      if (checkResult.error) throw new Error(checkResult.error.message);
      throw new Error('isOrderedPostReactedByUser::UNRECOGNIZED');
    }
    return checkResult.success.isReacted;
  }

  //@Cron(CronExpression.EVERY_SECOND)
  //@Interval(100)
  // async resender(): Promise<void> {
  //   await
  //   this.checkUserOrderExecutions('970af2f8-5419-11ef-becf-cb1b68b1f44c');
  // }

  async checkUserOrderExecutions(telegramAppId: string): Promise<void> {
    const orderExecutions =
      await this.database.getPublicationEmojisOrderExecutionsByTelegramAppId({
        telegramAppId,
      });
    for (const orderExecution of orderExecutions) {
      const orderId = orderExecution.orderId;
      if (orderId != null) {
        await this.resendReaction({ telegramAppId, orderId });
      }
    }
  }

  async resendReaction({
    telegramAppId,
    orderId,
  }: {
    telegramAppId: string;
    orderId: string;
  }): Promise<void> {
    const order = await this.database.getPublicationEmojisOrderById({
      id: orderId,
    });
    if (!order) {
      throw new Error('resendReaction::order not exist');
    }
    if (order.expireDate && Date.now() >= fromEdgedbDatetoUTC(order.expireDate))
      return;
    const emoji = order.emoji.emoji;
    const publication = await this.publicationService.getPublicationById({
      id: order.publicationId,
    });
    const postId = publication.postId;
    if (!postId) {
      throw new Error('resendReaction::publication of order has no posts');
    }
    const isPostReacted = await this.isOrderedPostReactedByUser(postId, emoji);
    if (!isPostReacted) {
      const resp = await this.telegramChannelGRPCService.sendReaction({
        postId,
        emoji: order.emoji.emoji,
      });
      if (resp instanceof Observable) {
        await firstValueFrom(resp);
      }
    } else {
      console.log(
        'resendReaction::user: ' +
          telegramAppId +
          ' has reacted on telegram post: ' +
          postId +
          ' ordered in ' +
          orderId,
      );
    }
  }
}
