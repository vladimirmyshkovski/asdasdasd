import { CreateContentErrorResponse, ErrorCode, CreateContentRequest, CreateContentResponse } from '../content.pb';
export declare class CreateContentRequestDto implements CreateContentRequest {
    raw: string;
}
export declare class CreateContentSuccessResponseDto implements CreateContentSuccessResponseDto {
    id: string;
}
export declare class CreateContentErrorResponseDto implements CreateContentErrorResponse {
    code: ErrorCode;
    message: string;
}
export declare class CreateContentResponseDto implements CreateContentResponse {
    success?: CreateContentSuccessResponseDto;
    error?: CreateContentErrorResponseDto;
}
