export class GetJobByIdInputDto {
  organizationId: string;

  id: string;
}

export class GetJobByIdOutputDto {
  jobId: string;
  publicationId: string | null;
}
