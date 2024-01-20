import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import { createPublication } from '@apps/backend/cms-service/edgeql/queries';
import { CreatePublicationInputDto, CreatePublicationOutputDto } from '../dto';

@Injectable()
export class ProviderDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, postId, startAt, endAt } = request;

    // startAt.setFullYear(2023, 9, 23); // request.endDate;
    // endAt.setFullYear(2023, 10, 23); // request.endDate;
    const { id } = await createPublication(this.$edgedb.client, {
      contentId,
      planId,
      postId,
      startAt,
      endAt,
    });
    return { id };
  }
}
