import {
  GetContentByIdErrorResponse,
  GetContentByIdRequest,
  GetContentByIdResponse,
  GetContentByIdSuccessResponse,
  ContentServiceErrorCode,
} from "../content.pb";
import { IsOptional, IsString, IsUUID } from "class-validator";

// `id` is declared here because cms-service uses it (see
// content.service.ts: `request.id` and `contentId: request.id`).
// In api-gateway, the GET /cms/content/:id controller passes the id
// from `@Param('id')` rather than relying on the body, so the body DTO
// is allowed to be empty. @IsOptional lets the global ValidationPipe
// accept the empty body of a GET request, while cms-service still
// gets the required `id` from the proto payload.
// `id` is required here because cms-service passes it directly to the
// gRPC service from the proto payload (see cms-service content.service.ts).
// In api-gateway, the controller reads the id from @Param('id') instead
// of the body and uses an empty DTO (see api-gateway's local
// getContentById.dto.ts), so this DTO is only validated for the cms
// edge where the body does carry the id.
export class GetContentByIdRequestDto implements GetContentByIdRequest {
  organizationId?: string;
  @IsUUID()
  id: string;
}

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
