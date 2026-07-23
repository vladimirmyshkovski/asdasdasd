import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import {
  GetContentByIdSuccessResponse,
  GetContentsRequest,
  GetContentsSuccessResponse,
} from '@proto/cms/content/content.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class GetContentsRequestDto implements GetContentsRequest {
  @ApiProperty({
    description: 'Pagination offset (default 0)',
    example: 0,
    format: 'int64',
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  offset?: number;

  @ApiProperty({
    description: 'Page size limit (default 50)',
    example: 50,
    format: 'int64',
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;
}

export class GetContentsSuccessResponseDto implements GetContentsSuccessResponse {
  contents: GetContentByIdSuccessResponse[] = [];
}

export class GetContentsErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.CONTENT_INVALID_ID,
  })
  code: CmsServiceErrorCode;
  message: string;
}

export class GetContentsResponseDto {
  success?: GetContentsSuccessResponseDto;
  error?: GetContentsErrorResponseDto;
}
