import { DeleteContentByIdErrorResponse, ErrorCode, DeleteContentByIdRequest, DeleteContentByIdResponse } from '../content.pb';
export declare class DeleteContentByIdRequestDto implements DeleteContentByIdRequest {
    id: string;
    readonly isDeleted: boolean;
}
export declare class DeleteContentByIdSuccessResponseDto implements DeleteContentByIdSuccessResponseDto {
    id: string;
}
export declare class DeleteContentByIdErrorResponseDto implements DeleteContentByIdErrorResponse {
    code: ErrorCode;
    message: string;
}
export declare class DeleteContentByIdResponseDto implements DeleteContentByIdResponse {
    success?: DeleteContentByIdSuccessResponseDto;
    error?: DeleteContentByIdErrorResponseDto;
}
