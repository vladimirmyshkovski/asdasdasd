import { UpdatePublicationByIdErrorResponse, UpdatePublicationByIdErrorResponse_ErrorCode, UpdatePublicationByIdRequest, UpdatePublicationByIdResponse, UpdatePublicationByIdSuccessResponse } from '../publication.pb';
export declare class UpdatePublicationByIdRequestDto implements UpdatePublicationByIdRequest {
    id: string;
    channelId?: string | undefined;
    contentId: string;
    planId: string;
    postId: string;
    startAt: string;
    endAt: string;
    status: string;
}
export declare class UpdatePublicationByIdOutputDto {
    id: string;
}
export declare class UpdatePublicationByIdSuccessResponseDto extends UpdatePublicationByIdOutputDto implements UpdatePublicationByIdSuccessResponse {
}
export declare class UpdatePublicationByIdErrorResponseDto implements UpdatePublicationByIdErrorResponse {
    code: UpdatePublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare class UpdatePublicationByIdResponseDto implements UpdatePublicationByIdResponse {
    success?: UpdatePublicationByIdSuccessResponseDto;
    error?: UpdatePublicationByIdErrorResponseDto;
}
