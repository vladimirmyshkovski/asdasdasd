import { CreatePublicationErrorResponse, CreatePublicationErrorResponse_ErrorCode, CreatePublicationRequest, CreatePublicationResponse, CreatePublicationSuccessResponse } from '../publication.pb';
export declare class CreatePublicationRequestDto implements CreatePublicationRequest {
    channelId: string;
    contentId: string;
    planId: string;
    postId: string;
    startDate: string;
    endDate: string;
}
export declare class CreatePublicationSuccessResponseDto implements CreatePublicationSuccessResponse {
    id: string;
}
export declare class CreatePublicationErrorResponseDto implements CreatePublicationErrorResponse {
    code: CreatePublicationErrorResponse_ErrorCode;
    message: string;
}
export declare class CreatePublicationResponseDto implements CreatePublicationResponse {
    success?: CreatePublicationSuccessResponseDto;
    error?: CreatePublicationErrorResponseDto;
}
