import { UpdateContentByIdErrorResponse, UpdateContentByIdErrorResponse_ErrorCode, UpdateContentByIdRequest, UpdateContentByIdResponse } from '../content.pb';
export declare class UpdateContentByIdRequestDto implements UpdateContentByIdRequest {
    id: string;
    raw: string;
    versionId: string;
}
export declare class UpdateContentByIdSuccessResponseDto implements UpdateContentByIdSuccessResponseDto {
    id: string;
}
export declare class UpdateContentByIdErrorResponseDto implements UpdateContentByIdErrorResponse {
    code: UpdateContentByIdErrorResponse_ErrorCode;
    message: string;
}
export declare class UpdateContentByIdResponseDto implements UpdateContentByIdResponse {
    success?: UpdateContentByIdSuccessResponseDto;
    error?: UpdateContentByIdErrorResponseDto;
}
