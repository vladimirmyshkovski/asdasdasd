import { GetPublicationByIdErrorResponse, GetPublicationByIdErrorResponse_ErrorCode, GetPublicationByIdRequest, GetPublicationByIdResponse, GetPublicationByIdSuccessResponse } from '../publication.pb';
export declare class GetPublicationByIdInputDto {
    id: string;
}
export declare class GetPublicationByIdRequestDto extends GetPublicationByIdInputDto implements GetPublicationByIdRequest {
    content: string;
    text: string;
    tags: string[];
}
export declare class GetPublicationByIdOutputDto {
    id: string;
    plan: {
        id: string;
    };
    postId: string | null;
    content: {
        id: string;
    } | null;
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
