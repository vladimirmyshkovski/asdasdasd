import { Injectable, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import type {
  GetPublicationByIdArgs,
  GetPublicationByIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
  UpdatePublicationByIdArgs,
  UpdatePublicationByIdReturns,
} from '../../edgeql/queries';
import {
  createPublication,
  getPublicationById,
  getPublicationsByPlanId,
  updatePublicationById,
} from '../../edgeql/queries';
import { EdgeDBService } from '@kvads/edgedb-module';
import { CreatePublicationOutputDto, GetPublicationByIdInputDto } from './dto';
import { logger } from './publication.logger';
import { CreatePublicationRequest } from './publication.pb';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationById';
import { ProviderDatabaseProvider } from './providers/db.provider';

@Injectable()
export class PublicationService implements OnModuleInit {
  // private channelGRPCService: ChannelServiceController;
  private logger = logger;
  constructor(
    // private readonly postService: PostService,
    private schedulerRegistry: SchedulerRegistry,
    private readonly $edgedb: EdgeDBService, // @Inject(CHANNEL_SERVICE_NAME) private channelClient: ClientGrpc,
    private readonly providerDatabaseProvider: ProviderDatabaseProvider,
  ) {}

  onModuleInit() {
    // this.channelGRPCService =
    //   this.channelClient.getService<ChannelServiceController>(
    //     CHANNEL_SERVICE_NAME,
    //   );
  }

  async createPublication(
    request: CreatePublicationRequest,
  ): Promise<CreatePublicationOutputDto> {
    const { channelId, contentId, planId, postId } = request;
    const startAt = new Date(); // request.startDate;
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    // startAt.setFullYear(2023, 9, 23); // request.endDate;
    // endAt.setFullYear(2023, 10, 23); // request.endDate;
    const { id } = await this.providerDatabaseProvider.createPublication({
      contentId,
      planId,
      postId,
      startAt,
      endAt,
    });
    if (startAt) {
      const callback = () => {
        console.log('need to create publication');
        console.log(`${channelId}`);
        /*return this.postService.createPost({
          channel,
          externalId: '',
          symbol: '',
          name: '',
          amount: '',
          platform: 'Telegram',
          link: '',
        });
      */
      };
      this.addPublicationTask({ id, callback, date: startAt });
      /*
      const pubDate = new Date(startAt);
      const now = new Date();
      const milliseconds =
        now.getMilliseconds() - pubDate.getMilliseconds() + 30000;
      console.log('milliseconds', milliseconds);
      const timeout = setTimeout(callback, milliseconds);
      const name = `Create post for publication # ${id} by publicationDate ${startAt}`;
      this.logger.warn(name);
      this.schedulerRegistry.addTimeout(name, timeout);
      */
    } else if (endAt) {
      const callback = () => {
        console.log('deletion!!!!');
        console.log(`${channelId}`);
      };
      this.addPublicationTask({ id, callback, date: startAt });
    } else if (!startAt && !endAt) {
      throw new Error('Fuck yeah');
    }
    /*
    let { channel } = request;
    const { publicationDate, deletionDate, tags } = request;
    if (!channel) {
      const response = await this.channelGRPCService.getChannelsByTags({
        tags,
      });
      if (response instanceof Observable) {
      } else {
        const {
          success: { channels },
        } = response;
        channel = channels[0].id;
      }
    }
    if (publicationDate) {
      const callback = () => {
        return this.postService.createPost({
          channel,
          externalId: '',
          symbol: '',
          name: '',
          amount: '',
          platform: 'Telegram',
          link: '',
        });
      };
      const pubDate = new Date(publicationDate);
      const now = new Date();
      const milliseconds = now.getMilliseconds() - pubDate.getMilliseconds();
      const timeout = setTimeout(callback, milliseconds);
      const name = `Create post for publication # ${id} by publicationDate ${publicationDate}`;
      this.logger.warn(name);
      this.schedulerRegistry.addTimeout(name, timeout);
    } else if (deletionDate) {
      const callback = () => {
        return this.unpublishPublication({ id });
      };
      const delDate = new Date(deletionDate);
      const now = new Date();
      const milliseconds = now.getMilliseconds() - delDate.getMilliseconds();
      const timeout = setTimeout(callback, milliseconds);
      const name = `Unpublish publication # ${id} by deletionDate ${deletionDate}`;
      this.logger.warn(name);
      this.schedulerRegistry.addTimeout(name, timeout);
    } else {
      return this.postService.createPost({
        channel,
        externalId: '',
        symbol: '',
        name: '',
        amount: '',
        platform: 'Telegram',
        link: '',
      });
    }
    */
    return { id };
  }

  private async addPublicationTask(opts: {
    id: string;
    date: Date;
    callback: (...args: any) => void;
  }) {
    const { id, date, callback } = opts;
    // const callback = () => {};
    const now = new Date();
    const milliseconds = now.getMilliseconds() - date.getMilliseconds() + 30000;
    // console.log('milliseconds', milliseconds);
    const timeout = setTimeout(callback, milliseconds);
    // const name = `Create post for publication # ${id} by publicationDate ${date}`;
    // this.logger.warn(name);
    this.schedulerRegistry.addTimeout(id, timeout);
  }

  async getPublicationById(
    request: GetPublicationByIdInputDto,
  ): Promise<GetPublicationByIdReturns | null> {
    return await this.providerDatabaseProvider.getPublicationById(request);
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    return await getPublicationsByPlanId(this.$edgedb.client, request);
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdReturns> {
    const { id, contentId, planId, postId } = request;
    const startAt = new Date(); // request.startDate;
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    return await this.providerDatabaseProvider.updatePublicationById({
      id,
      contentId,
      planId,
      postId,
      startAt,
      endAt,
    });
  }
  /*
  async getPublicationsByContent(
    request: GetPublicationsByContentInputDto,
  ): Promise<GetPublicationsByContentOutputDto[]> {
    return await getPublicationsByContent(this.$edgedb.client, request);
  }

  async getPublicationsStatByTags(
    request: GetPublicationsStatByTagsInputDto,
  ): Promise<GetPublicationsStatByTagsOutputDto[]> {
    return await getPublicationsStatByTags(this.$edgedb.client, request);
  }

  private async unpublishPublication({ id }: { id: string }) {
    return;
  }
  */
}
