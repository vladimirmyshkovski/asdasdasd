export class FileRequestDto {
  text: string;
  url: string;
}

export class PublicPostInputDto {
  appId: string;
  channelId: string;
  message: string;
  files: FileRequestDto[];
}

export class PublicPostRequestDto {
  publicationId: string;
}
