import { IsString } from "class-validator";
import {
  ContentServiceErrorCode,
  CreateContentErrorResponse,
  CreateContentRequest,
  CreateContentResponse,
} from "../content.pb";

export class CreateContentRequestDto implements CreateContentRequest {
  organizationId?: string;
  // @IsString is required so the global ValidationPipe (whitelist +
  // forbidNonWhitelisted) accepts `raw` in the request body. Without a
  // class-validator decorator, the field has no metadata and the pipe
  // rejects every POST /cms/content with 400.
  @IsString()
  raw: string;
}

export class CreateContentSuccessResponseDto implements CreateContentSuccessResponseDto {
  id: string;
}

export class CreateContentErrorResponseDto implements CreateContentErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class CreateContentResponseDto implements CreateContentResponse {
  success?: CreateContentSuccessResponseDto;
  error?: CreateContentErrorResponseDto;
}
