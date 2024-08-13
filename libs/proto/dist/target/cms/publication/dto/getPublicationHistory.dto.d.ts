import { GetPublicationByIdSuccessResponse, GetPublicationsByPlanChannelIdErrorResponse, PublicationServiceErrorCode, GetPublicationsByPlanChannelIdRequest, GetPublicationsByPlanChannelIdResponse, GetPublicationsByPlanChannelIdSuccessResponse, PublicationActionOrder } from '../publication.pb';
export declare class GetPublicationsByPlanChannelIdInputDto implements GetPublicationsByPlanChannelIdRequest {
    channelId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export declare class GetPublicationsByPlanChannelIdOutputDto implements NonNullable<GetPublicationsByPlanChannelIdSuccessResponse> {
    publications: {
        id: string;
        plan: {
            id: string;
        };
        postId: string;
        channelId: string;
        content: {
            id: string;
        };
        startDate: string;
        endDate: string;
        status: 'Archived' | 'Created' | 'Planed' | 'Published';
        orders: PublicationActionOrder[];
    }[];
}
export declare class GetPublicationsByPlanChannelIdRequestDto implements GetPublicationsByPlanChannelIdRequest {
    offset: number;
    limit: number;
    channelId: string;
}
export declare class GetPublicationsByPlanChannelIdSuccessResponseDto implements GetPublicationsByPlanChannelIdSuccessResponse {
    publications: GetPublicationByIdSuccessResponse[];
}
export declare class GetPublicationsByPlanChannelIdErrorResponseDto implements GetPublicationsByPlanChannelIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export declare class GetPublicationsByPlanChannelIdResponseDto implements GetPublicationsByPlanChannelIdResponse {
    success?: GetPublicationsByPlanChannelIdSuccessResponseDto;
    error?: GetPublicationsByPlanChannelIdErrorResponseDto;
}
