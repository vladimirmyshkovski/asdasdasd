import { Injectable } from '@nestjs/common';

import { EdgeDBService } from '@kvads/edgedb-module';
import {
  CreateJobInputDto,
  CreateJobOutputDto,
  GetJobByIdInputDto,
  GetJobByIdOutputDto,
} from '@kvads/proto/dist/target/cms/publication/dto';
import { createJob, getJobById } from '../../../edgeql/queries';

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
