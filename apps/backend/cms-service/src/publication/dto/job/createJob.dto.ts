import { CreateJobArgs, CreateJobReturns } from '../../../../edgeql/queries';

export class CreateJobInputDto implements CreateJobArgs {
  jobId: string;
  publicationId: string;
  startAt: Date;
  endAt: Date;
}

export class CreateJobOutputDto implements CreateJobReturns {
  id: string;
}
