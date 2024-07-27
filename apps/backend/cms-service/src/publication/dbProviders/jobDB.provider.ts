import { Injectable } from '@nestjs/common';

import { EdgeDBService } from '@kvads/edgedb-module';
import {
  CreateJobInputDto,
  CreateJobOutputDto,
} from '../dto/job/createJob.dto';
import {
  createJob,
  getJobById,
} from '@apps/backend/cms-service/edgeql/queries';
import {
  GetJobByIdInputDto,
  GetJobByIdOutputDto,
} from '../dto/job/getJobById.dto';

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
