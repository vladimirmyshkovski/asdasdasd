import {
  GetContentByIdErrorResponse,
  GetContentByIdRequest,
  GetContentByIdResponse,
  GetContentByIdSuccessResponse,
  ContentServiceErrorCode,
} from "../content.pb";
import { IsString, IsUUID } from "class-validator";

// `id` comes from the URL via @Param('id'), so the body DTO omits it.
// See deleteCustomRole.dto.ts for the same pattern.
export class GetContentByIdRequestDto implements Omit<
  GetContentByIdRequest,
  "id"
> {}

export class GetContentByIdSuccessResponseDto implements GetContentByIdSuccessResponse {
  @IsUUID()
  id: string;

  @IsString()
  raw: string;

  @IsString()
  versionId: string;

  @IsString()
  prev: string;

  @IsString()
  next: string;
}

export class GetContentByIdErrorResponseDto implements GetContentByIdErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class GetContentByIdResponseDto implements GetContentByIdResponse {
  success?: GetContentByIdSuccessResponseDto;
  error?: GetContentByIdErrorResponseDto;
}
