import { GetContentByIdErrorResponse, ErrorCode, GetContentByIdRequest, GetContentByIdResponse } from '../content.pb';
export declare class GetContentByIdRequestDto implements GetContentByIdRequest {
    id: string;
}
export declare class GetContentByIdSuccessResponseDto implements GetContentByIdSuccessResponseDto {
    id: string;
    raw: string;
    versionId: string;
}
export declare class GetContentByIdErrorResponseDto implements GetContentByIdErrorResponse {
    code: ErrorCode;
    message: string;
}
export declare class GetContentByIdResponseDto implements GetContentByIdResponse {
    success?: GetContentByIdSuccessResponseDto;
    error?: GetContentByIdErrorResponseDto;
}
