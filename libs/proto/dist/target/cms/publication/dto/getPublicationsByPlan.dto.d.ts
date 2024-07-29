import { GetPublicationByIdErrorResponse, GetPublicationByIdErrorResponse_ErrorCode, GetPublicationByIdResponse, GetPublicationByIdSuccessResponse, GetPublicationsByPlanIdRequest } from '../publication.pb';
export declare class GetPublicationsByPlanIdInputDto {
    planId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export declare class GetPublicationsByPlanIdRequestDto extends GetPublicationsByPlanIdInputDto implements GetPublicationsByPlanIdRequest {
    id: string;
    content: string;
    text: string;
    tags: string[];
}
export declare class GetPublicationByIdOutputDto {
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
export declare class GetPublicationByIdSuccessResponseDto implements GetPublicationByIdSuccessResponse {
    id: string;
    text: string;
    postId: string;
    plan: {
        id: string;
    };
    content: {
        id: string;
    };
    startDate: string;
    endDate: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published';
}
export declare class GetPublicationByIdErrorResponseDto implements GetPublicationByIdErrorResponse {
    code: GetPublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare class GetPublicationByIdResponseDto implements GetPublicationByIdResponse {
    success?: GetPublicationByIdSuccessResponseDto;
    error?: GetPublicationByIdErrorResponseDto;
}
