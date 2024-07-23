import { GetJobByIdArgs, GetJobByIdReturns } from '../../../../edgeql/queries';

export class GetJobByIdInputDto implements GetJobByIdArgs {
  id: string;
}

export class GetJobByIdOutputDto implements NonNullable<GetJobByIdReturns> {
  jobId: string;
  publicationId: string | null;
}
