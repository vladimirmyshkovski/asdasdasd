export declare class FileRequestDto {
    text: string;
    url: string;
    id: string;
    number: string;
}
export declare class PublishPostInputDto {
    appId: string;
    channelId: string;
    message: string;
    files: FileRequestDto[];
}
export declare class PublishPostRequestDto {
    publicationId: string;
}
