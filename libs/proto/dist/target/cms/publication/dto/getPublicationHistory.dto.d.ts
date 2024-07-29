import { GetPublicationByIdSuccessResponse, GetPublicationsByPlanChannelErrorResponse, GetPublicationsByPlanChannelErrorResponse_ErrorCode, GetPublicationsByPlanChannelRequest, GetPublicationsByPlanChannelResponse, GetPublicationsByPlanChannelSuccessResponse } from '../publication.pb';
export declare class GetPublicationsByPlanChannelInputDto {
    channel: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export declare class GetPublicationsByPlanChannelOutputDto {
    id: string;
    plan: {
        id: string;
    };
    postId: string;
    content: {
        id: string;
    };
    text: string;
    tags: string[];
    startDate: string;
    endDate: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published';
}
export declare class GetPublicationsByPlanChannelRequestDto implements GetPublicationsByPlanChannelRequest {
    offset: number;
    limit: number;
    channel: string;
}
export declare class GetPublicationsByPlanChannelSuccessResponseDto implements GetPublicationsByPlanChannelSuccessResponse {
    publications: GetPublicationByIdSuccessResponse[];
}
export declare class GetPublicationsByPlanChannelErrorResponseDto implements GetPublicationsByPlanChannelErrorResponse {
    code: GetPublicationsByPlanChannelErrorResponse_ErrorCode;
    message: string;
}
export declare class GetPublicationsByPlanChannelResponseDto implements GetPublicationsByPlanChannelResponse {
    success?: GetPublicationsByPlanChannelSuccessResponseDto;
    error?: GetPublicationsByPlanChannelErrorResponseDto;
}
