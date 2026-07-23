import {
  ContentServiceErrorCode,
  DeleteContentByIdErrorResponse,
  DeleteContentByIdResponse,
} from '@proto/cms/content/content.pb';
import { IsOptional, IsUUID } from 'class-validator';

export class DeleteContentByIdRequestDto {
  @IsOptional()
  @IsUUID()
  id?: string;
  readonly isDeleted: boolean = true;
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
