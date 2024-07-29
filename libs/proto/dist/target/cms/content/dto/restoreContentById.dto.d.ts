import { RestoreContentByIdErrorResponse, RestoreContentByIdErrorResponse_ErrorCode, RestoreContentByIdRequest, RestoreContentByIdResponse } from '../content.pb';
export declare class RestoreContentByIdRequestDto implements RestoreContentByIdRequest {
    id: string;
    readonly isDeleted: boolean;
}
export declare class RestoreContentByIdSuccessResponseDto implements RestoreContentByIdSuccessResponseDto {
    id: string;
}
export declare class RestoreContentByIdErrorResponseDto implements RestoreContentByIdErrorResponse {
    code: RestoreContentByIdErrorResponse_ErrorCode;
    message: string;
}
export declare class RestoreContentByIdResponseDto implements RestoreContentByIdResponse {
    success?: RestoreContentByIdSuccessResponseDto;
    error?: RestoreContentByIdErrorResponseDto;
}
