import { GetPublicationsByPlanIdErrorResponse, GetPublicationsByPlanIdErrorResponse_ErrorCode, GetPublicationsByPlanIdRequest, GetPublicationsByPlanIdResponse } from '../publication.pb';
export declare class GetPublicationsByPlanIdInputDto {
    planId: string;
    offset: number | undefined;
    limit: number | undefined;
}
export declare class GetPublicationsByPlanIdRequestDto extends GetPublicationsByPlanIdInputDto implements GetPublicationsByPlanIdRequest {
    id: string;
    offset: number | undefined;
    limit: number | undefined;
}
export declare class GetPublicationsByPlanIdOutputDto {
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
export declare class GetPublicationsByPlanIdSuccessResponseDto {
    publications: {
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
    }[];
}
export declare class GetPublicationsByPlanIdErrorResponseDto implements GetPublicationsByPlanIdErrorResponse {
    code: GetPublicationsByPlanIdErrorResponse_ErrorCode;
    message: string;
}
export declare class GetPublicationsByPlanIdResponseDto implements GetPublicationsByPlanIdResponse {
    success?: GetPublicationsByPlanIdSuccessResponseDto;
    error?: GetPublicationsByPlanIdErrorResponseDto;
}
