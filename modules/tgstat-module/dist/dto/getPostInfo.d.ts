import { Media } from './media';
export declare class GetPostInfoSuccessResponseDto {
    id: number;
    date: number;
    views: number;
    link: string;
    channel_id: number;
    forwarded_from: null;
    is_deleted: number;
    text: string;
    media: Media;
}
export declare class GetPostInfoResponseDto {
    status: string;
    response: GetPostInfoSuccessResponseDto;
}
export declare class GetPostInfoRequestDto {
    postId: string;
}
