import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  GetPublicationByIdArgs,
  GetPublicationByIdReturns,
  GetPublicationByPostIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
  GetPublicationsByPlanChannelIdReturns,
  IsPublicationDeletedByIdArgs,
  IsPublicationDeletedByIdReturns,
  SwitchIsDeletedPublicationByIdArgs,
  SwitchIsDeletedPublicationByIdReturns,
  UpdatePublicationByIdReturns,
  createPublication,
  getPublicationById,
  getPublicationByPostId,
  getPublicationsByChannelId as getPublicationsByChannelIdQuery,
  getPublicationsByPlanChannelId,
  getPublicationsByPlanId,
  isPublicationDeletedById,
  switchIsDeletedPublicationById,
  updatePublicationById,
  createPublicationViewsOrder,
  createPublicationEmojisOrder,
  createPublicationJoinsOrder,
  createPublicationViewsOrderExecution,
  createPublicationEmojisOrderExecution,
  createPublicationJoinsOrderExecution,
  createJob,
  getJobById,
  GetPublicationsByChannelIdArgs,
  GetPublicationsByPlanChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  CreatePublicationJoinsOrderArgs,
  CreatePublicationJoinsOrderReturns,
  CreatePublicationJoinsOrderExecutionArgs,
  CreatePublicationJoinsOrderExecutionReturns,
  CreatePublicationViewsOrderReturns,
  CreatePublicationViewsOrderArgs,
  CreatePublicationViewsOrderExecutionArgs,
  CreatePublicationViewsOrderExecutionReturns,
  CreatePublicationEmojisOrderArgs,
  CreatePublicationEmojisOrderReturns,
  CreatePublicationEmojisOrderExecutionArgs,
} from '../../../edgeql/queries';
import {
  CreatePublicationOutputDto,
  CreateJobInputDto,
  CreateJobOutputDto,
  GetJobByIdInputDto,
  GetJobByIdOutputDto,
} from '@kvads/proto/target/cms/publication/dto';
import { UpdatePublicationByIdInputDto } from '../dto/updatePublicationByIdRequest.dto';
import { PublicationStatus } from '../../app.interfaces';
import { CreatePublicationInputDto } from '../dto/createPublicationInputDto';

@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const {
      contentId,
      planId,
      channelId,
      organizationId,
      startDate,
      endDate,
      postId,
      status,
      autoImported,
    } = request;

    const now = new Date();
    const effectiveStartDate = startDate ? startDate : now.toISOString();
    const effectiveEndDate = endDate
      ? endDate
      : new Date(now.getTime() + 3_600_000).toISOString();

    const { id } = await createPublication(this.$gel.client, {
      contentId,
      channelId,
      organizationId,
      planId,
      postId,
      startDate: effectiveStartDate,
      endDate: effectiveEndDate,
      status: status == undefined ? 'Created' : (status as PublicationStatus),
      autoImported: autoImported === true,
    });
    return { id };
  }

  /**
   * Publication that was created for the given telegram post. Used by the
   * auto-import to detect that the messages were imported before.
   */
  async getPublicationByPostId(request: {
    postId: string;
    organizationId: string;
  }): Promise<GetPublicationByPostIdReturns | null> {
    return await getPublicationByPostId(this.$gel.client, request);
  }

  async getPublicationById(
    request: GetPublicationByIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationByIdReturns | null> {
    return await getPublicationById(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationsByPlanChannelIdReturns> {
    return await getPublicationsByPlanChannelId(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationsByChannelIdReturns> {
    return await getPublicationsByChannelIdQuery(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationsByPlanIdReturns> {
    const response = await getPublicationsByPlanId(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
    return response;
  }

  async updatePublicationById(
    request: UpdatePublicationByIdInputDto,
  ): Promise<UpdatePublicationByIdReturns> {
    const publication = await updatePublicationById(this.$gel.client, {
      ...request,
      planId: String(request.planId),
      contentId: String(request.contentId),
      status: request.status,
    });
    return publication;
  }

  async switchIsDeletedPublicationById(
    request: SwitchIsDeletedPublicationByIdArgs,
  ): Promise<SwitchIsDeletedPublicationByIdReturns> {
    return await switchIsDeletedPublicationById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async isPublicationDeletedById(
    request: IsPublicationDeletedByIdArgs,
  ): Promise<IsPublicationDeletedByIdReturns> {
    return await isPublicationDeletedById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    return await createPublicationJoinsOrder(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return await createPublicationJoinsOrderExecution(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderReturns> {
    return await createPublicationViewsOrder(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return await createPublicationViewsOrderExecution(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return await createPublicationEmojisOrder(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationEmojisExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return await createPublicationEmojisOrderExecution(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }
}

@Injectable()
export class PublicationJobDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createJob(request: CreateJobInputDto): Promise<CreateJobOutputDto> {
    return await createJob(this.$gel.client, request);
  }

  async getJobById(
    request: GetJobByIdInputDto,
  ): Promise<GetJobByIdOutputDto | null> {
    return await getJobById(this.$gel.client, request);
  }
}
