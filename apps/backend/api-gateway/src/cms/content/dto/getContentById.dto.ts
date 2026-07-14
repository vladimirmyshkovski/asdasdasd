import {
  ContentServiceErrorCode,
  GetContentByIdErrorResponse,
  GetContentByIdResponse,
} from '@proto/cms/content/content.pb';
import { IsString, IsUUID } from 'class-validator';

// The api-gateway GET /cms/content/:id controller reads the id from
// @Param('id') (see content.controller.ts) and does not validate the
// request body against this DTO, so the DTO is empty on the
// api-gateway side. cms-service uses the same DTO shape (in
// libs/proto) and gets `id` from the proto payload.
export class GetContentByIdRequestDto {}

export class GetContentByIdSuccessResponseDto implements GetContentByIdSuccessResponseDto {
  @IsUUID()
  id: string;

  @IsString()
  raw: string;

  @IsString()
  versionId: string;
}

export class GetContentByIdErrorResponseDto implements GetContentByIdErrorResponse {
  code: ContentServiceErrorCode;
  message: string;
}

export class GetContentByIdResponseDto implements GetContentByIdResponse {
  success?: GetContentByIdSuccessResponseDto;
  error?: GetContentByIdErrorResponseDto;
}
