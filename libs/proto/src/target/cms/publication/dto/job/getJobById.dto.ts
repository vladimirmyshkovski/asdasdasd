export class GetJobByIdInputDto {
  id: string;
}

export class GetJobByIdOutputDto {
  jobId: string;
  publicationId: string | null;
}
