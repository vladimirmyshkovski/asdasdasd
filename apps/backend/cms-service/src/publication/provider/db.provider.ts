import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  GetPublicationByIdArgs,
  GetPublicationByIdReturns,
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
  getPublicationsByPlanChannelId,
  getPublicationsByPlanId,
  isPublicationDeletedById,
  switchIsDeletedPublicationById,
  updatePublicationById,
  getPublicationsByChannelId,
  createPublicationViewsOrder,
  createPublicationEmojisOrder,
  createPublicationJoinsOrder,
  createPublicationViewsOrderExecution,
  createPublicationEmojisOrderExecution,
  createPublicationJoinsOrderExecution,
  createJob,
  getJobById,
  GetPublicationsByChannelIdArgs,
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
  CreatePublicationInputDto,
  CreatePublicationOutputDto,
  UpdatePublicationByIdInputDto,
  GetPublicationsByPlanChannelIdInputDto,
  CreateJobInputDto,
  CreateJobOutputDto,
  GetJobByIdInputDto,
  GetJobByIdOutputDto,
} from '@kvads/proto/dist/target/cms/publication/dto';
import e from '../../../edgeql';

@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, startDate, endDate } = request;

    const { id } = await createPublication(this.$edgedb.client, {
      contentId,
      channelId,
      planId,
      startDate,
      endDate,
    });
    return { id };
  }

  async getPublicationById(
    request: GetPublicationByIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationByIdReturns | null> {
    return await getPublicationById(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdInputDto,
    auth?: { token: string },
  ): Promise<GetPublicationsByPlanChannelIdReturns> {
    return await getPublicationsByPlanChannelId(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationsByChannelIdReturns> {
    return await getPublicationsByPlanChannelId(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationsByPlanIdReturns> {
    console.log('request in getPublicationsByPlanId', request);
    const response = await getPublicationsByPlanId(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
    console.log('response in getPublicationsByPlanId', response);
    return response;
  }

  async updatePublicationById(
    request: UpdatePublicationByIdInputDto,
  ): Promise<UpdatePublicationByIdReturns> {
    console.log(
      'request in PublicationDatabaseProvider updatePublicationById',
      request,
    );
    /*
    const query = e.update(e.Publication, (publication) => ({
      set: { ...request },
    }));
    const result = await query.run(this.$edgedb.client);
    console.log('result', result)
    const pub = e.select(e.Publication, (publication) => ({
      filter: e.op(publication.id, '==', request.id),
      limit: e.int32(1),
    }));
    const query = e.insert(e.PublicationViewsOrder, {
      startAt: e.datetime(''),
      endAt: e.datetime(''),
    });
    */
    const publication = await updatePublicationById(this.$edgedb.client, {
      ...request,
      status: request.status as unknown as 'Archived' | 'Published',
    });
    console.log(
      'publication in PublicationDatabaseProvider updatePublicationById',
      publication,
    );
    return publication;
  }

  async switchIsDeletedPublicationById(
    input: SwitchIsDeletedPublicationByIdArgs,
  ): Promise<SwitchIsDeletedPublicationByIdReturns> {
    return await switchIsDeletedPublicationById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isPublicationDeletedById(
    input: IsPublicationDeletedByIdArgs,
  ): Promise<IsPublicationDeletedByIdReturns> {
    return await isPublicationDeletedById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async createPublicationJoinsOrder(
    input: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    return await createPublicationJoinsOrder(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async createPublicationJoinsOrderExecution(
    input: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return await createPublicationJoinsOrderExecution(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async createPublicationViewsOrder(
    input: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderReturns> {
    return await createPublicationViewsOrder(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async createPublicationViewsOrderExecution(
    input: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return await createPublicationViewsOrderExecution(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async createPublicationEmojisOrder(
    input: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return await createPublicationEmojisOrder(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async createPublicationEmojisExecution(
    input: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return await createPublicationEmojisOrderExecution(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}

@Injectable()
export class PublicationJobDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createJob(request: CreateJobInputDto): Promise<CreateJobOutputDto> {
    return await createJob(this.$edgedb.client, request);
  }

  async getJobById(
    request: GetJobByIdInputDto,
  ): Promise<GetJobByIdOutputDto | null> {
    return await getJobById(this.$edgedb.client, request);
  }
}
