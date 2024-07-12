export class FileRequestDto {
  text: string;
  url: string;
}

export class PublishPostInputDto {
  appId: string;
  channelId: string;
  message: string;
  files: FileRequestDto[];
}

export class PublishPostRequestDto {
  publicationId: string;
}
