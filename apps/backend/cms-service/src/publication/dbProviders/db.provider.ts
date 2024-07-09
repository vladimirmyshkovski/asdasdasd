import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  GetPublicationByIdArgs,
  GetPublicationByIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
  GetPublicationsByPlanChannelArgs,
  GetPublicationsByPlanChannelReturns,
  IsPublicationDeletedByIdArgs,
  IsPublicationDeletedByIdReturns,
  SwitchIsDeletedPublicationByIdArgs,
  SwitchIsDeletedPublicationByIdReturns,
  UpdatePublicationByIdReturns,
  createPublication,
  getPublicationById,
  getPublicationsByPlanChannel,
  getPublicationsByPlanId,
  isPublicationDeletedById,
  switchIsDeletedPublicationById,
  updatePublicationById,
} from '@apps/backend/cms-service/edgeql/queries';
import { CreatePublicationInputDto, CreatePublicationOutputDto } from '../dto';
import { UpdatePublicationByIdInputDto } from '../dto/updatePublicationById';
import { GetPublicationsByPlanChannelInputDto } from '../dto/getPublicationHistory.dto';

@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, postId, startAt, endAt } = request;

    const { id } = await createPublication(this.$edgedb.client, {
      contentId,
      planId,
      postId,
      startAt,
      endAt,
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

  async getPublicationsByPlanChannel(
    request: GetPublicationsByPlanChannelInputDto,
    auth?: { token: string },
  ): Promise<GetPublicationsByPlanChannelReturns> {
    return await getPublicationsByPlanChannel(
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
    return await getPublicationsByPlanId(
      this.$edgedb.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),

      request,
    );
  }

  async updatePublicationById(
    request: UpdatePublicationByIdInputDto,
  ): Promise<UpdatePublicationByIdReturns> {
    return await updatePublicationById(this.$edgedb.client, request);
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
}
