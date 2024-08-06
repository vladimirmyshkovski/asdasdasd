import { CreatePublicationErrorResponse, PublicationServiceErrorCode, CreatePublicationRequest, CreatePublicationResponse, CreatePublicationSuccessResponse } from '../publication.pb';
export declare class CreatePublicationRequestDto implements CreatePublicationRequest {
    planId: string;
    contentId: string;
    channelId: string | undefined;
    postId: string | undefined;
    startDate?: string;
    endDate?: string;
}
export declare class CreatePublicationInputDto extends CreatePublicationRequestDto {
    startAt: Date;
    endAt: Date;
}
export declare class CreatePublicationSuccessResponseDto implements CreatePublicationSuccessResponse {
    id: string;
}
export declare class CreatePublicationOutputDto {
    id: string;
}
export declare class CreatePublicationErrorResponseDto implements CreatePublicationErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export declare class CreatePublicationResponseDto implements CreatePublicationResponse {
    success?: CreatePublicationSuccessResponseDto;
    error?: CreatePublicationErrorResponseDto;
}
