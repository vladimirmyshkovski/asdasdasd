import {
  CreateJobArgs,
  CreateJobReturns,
} from '@apps/backend/cms-service/edgeql/queries';

export class CreateJobInputDto implements CreateJobArgs {
  jobId: string;
  publicationId: string;
  startAt: Date;
  endAt: Date;
}

export class CreateJobOutputDto implements CreateJobReturns {
  id: string;
}
