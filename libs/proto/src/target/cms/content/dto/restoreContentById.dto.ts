import {
  RestoreContentByIdErrorResponse,
  RestoreContentByIdRequest,
  RestoreContentByIdResponse,
  ContentServiceErrorCode,
} from "../content.pb";
import { IsUUID } from "class-validator";

export class RestoreContentByIdRequestDto implements RestoreContentByIdRequest {
  organizationId?: string;
  id: string;
  readonly isDeleted: boolean = false;
}

export class RestoreContentByIdSuccessResponseDto implements RestoreContentByIdSuccessResponseDto {
  @IsUUID()
  id: string;
}

export class RestoreContentByIdErrorResponseDto implements RestoreContentByIdErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class RestoreContentByIdResponseDto implements RestoreContentByIdResponse {
  success?: RestoreContentByIdSuccessResponseDto;
  error?: RestoreContentByIdErrorResponseDto;
}
