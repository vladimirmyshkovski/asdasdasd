import { GetPublicationByIdErrorResponse, PublicationServiceErrorCode, GetPublicationByIdRequest, GetPublicationByIdResponse, GetPublicationByIdSuccessResponse, PublicationActionOrder } from '../publication.pb';
declare class PlanDto {
    id: string;
}
declare class ContentDto {
    id: string;
}
export declare class GetPublicationByIdInputDto {
    id: string;
}
export declare class GetPublicationByIdRequestDto extends GetPublicationByIdInputDto implements GetPublicationByIdRequest {
}
export declare class GetPublicationByIdOutputDto {
    id: string;
    plan: PlanDto;
    postId: string | null;
    channelId: string | null;
    content?: ContentDto | null;
    startDate: string;
    endDate: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published' | string;
    orders: PublicationActionOrder[];
}
export declare class GetPublicationByIdSuccessResponseDto implements GetPublicationByIdSuccessResponse {
    id: string;
    plan: PlanDto | undefined;
    content?: ContentDto | undefined;
    channelId?: string | undefined;
    postId?: string | undefined;
    startDate: string;
    endDate: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published' | string;
    orders: PublicationActionOrder[];
}
export declare class GetPublicationByIdErrorResponseDto implements GetPublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export declare class GetPublicationByIdResponseDto implements GetPublicationByIdResponse {
    success?: GetPublicationByIdSuccessResponseDto;
    error?: GetPublicationByIdErrorResponseDto;
}
export {};
