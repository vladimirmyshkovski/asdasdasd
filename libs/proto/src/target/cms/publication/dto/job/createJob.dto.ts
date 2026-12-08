export class CreateJobInputDto {
  organizationId: string;

  jobId: string;
  publicationId: string;
  startAt: Date;
  endAt: Date;
}

export class CreateJobOutputDto {
  id: string;
}
