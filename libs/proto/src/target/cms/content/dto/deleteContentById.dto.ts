import {
  DeleteContentByIdErrorResponse,
  DeleteContentByIdRequest,
  DeleteContentByIdResponse,
  ContentServiceErrorCode,
} from "../content.pb";
import { IsOptional, IsUUID } from "class-validator";

export class DeleteContentByIdRequestDto {
  organizationId?: string;
  @IsOptional()
  @IsUUID()
  id?: string;
}

export class DeleteContentByIdSuccessResponseDto implements DeleteContentByIdSuccessResponseDto {
  @IsUUID()
  id: string;
}

export class DeleteContentByIdErrorResponseDto implements DeleteContentByIdErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class DeleteContentByIdResponseDto implements DeleteContentByIdResponse {
  success?: DeleteContentByIdSuccessResponseDto;
  error?: DeleteContentByIdErrorResponseDto;
}
