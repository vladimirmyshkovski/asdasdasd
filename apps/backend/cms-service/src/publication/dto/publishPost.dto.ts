export declare class FileRequestDto {
  text: string;
  url: string;
  id: string;
}
export declare class PublishPostInputDto {
  channelId: string;
  files: FileRequestDto[];
}
export declare class PublishPostRequestDto {
  publicationId: string;
}
