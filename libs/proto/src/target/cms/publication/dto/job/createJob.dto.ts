export class CreateJobInputDto {
  jobId: string;
  publicationId: string;
  startAt: Date;
  endAt: Date;
}

export class CreateJobOutputDto {
  id: string;
}
