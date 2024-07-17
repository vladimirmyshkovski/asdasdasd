import {
  GetJobByIdArgs,
  GetJobByIdReturns,
} from '@apps/backend/cms-service/edgeql/queries';

export class GetJobByIdInputDto implements GetJobByIdArgs {
  id: string;
}

export class GetJobByIdOutputDto implements NonNullable<GetJobByIdReturns> {
  jobId: string;
  publicationId: string | null;
  startDate: string;
  endDate: string;
}
