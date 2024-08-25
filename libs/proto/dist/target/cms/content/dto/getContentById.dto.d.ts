import { GetContentByIdErrorResponse, ErrorCode, GetContentByIdRequest, GetContentByIdResponse, GetContentByIdSuccessResponse } from '../content.pb';
export declare class GetContentByIdRequestDto implements GetContentByIdRequest {
    id: string;
}
// export declare class GetContentByIdSuccessResponseDto implements GetContentByIdSuccessResponse {
//     id: string;
//     raw: string;
//     versionId: string;
// }
export declare class GetContentByIdSuccessResponseDto implements GetContentByIdSuccessResponse {
    id: string;
    raw: string;
    versionId: string;
    prev?: string;
    next?: string;
}
export declare class GetContentByIdErrorResponseDto implements GetContentByIdErrorResponse {
    code: ErrorCode;
    message: string;
}
export declare class GetContentByIdResponseDto implements GetContentByIdResponse {
    success?: GetContentByIdSuccessResponseDto;
    error?: GetContentByIdErrorResponseDto;
}
