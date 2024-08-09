import { UpdatePublicationByIdErrorResponse, PublicationServiceErrorCode, UpdatePublicationByIdRequest, UpdatePublicationByIdResponse, UpdatePublicationByIdSuccessResponse } from '../publication.pb';
import { PublicationStatus } from '../../cms.interfaces';
export declare class UpdatePublicationByIdRequestDto implements UpdatePublicationByIdRequest {
    id: string;
    channelId: string;
    contentId: string;
    planId: string;
    postId: string;
    status: string;
    startDate: string;
    endDate: string;
}
export declare class UpdatePublicationByIdInputDto {
    id: string;
    channelId: string;
    contentId: string;
    planId: string;
    postId: string;
    startDate: string;
    endDate: string;
    status: PublicationStatus;
}
export declare class UpdatePublicationByIdOutputDto {
    id: string;
}
export declare class UpdatePublicationByIdSuccessResponseDto extends UpdatePublicationByIdOutputDto implements UpdatePublicationByIdSuccessResponse {
}
export declare class UpdatePublicationByIdErrorResponseDto implements UpdatePublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export declare class UpdatePublicationByIdResponseDto implements UpdatePublicationByIdResponse {
    success?: UpdatePublicationByIdSuccessResponseDto;
    error?: UpdatePublicationByIdErrorResponseDto;
}
